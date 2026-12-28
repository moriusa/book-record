import assert from "node:assert/strict";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { storeDeployment, storePolicy } from "../src/services/storeDeployment.js";
import { books, userBooks, users, studySubscriptions } from "../src/db/schema.js";

const release = {
  AWS_LAMBDA_FUNCTION_NAME: "book-record-production-api",
  APP_STORE_ENVIRONMENT: "Production",
  APP_STORE_APPLE_ID: "6852963909",
  APP_STORE_GROUP_ID: "22769109",
  APP_STORE_SECRET_ARN:
    "arn:aws:secretsmanager:ap-northeast-1:000000000000:secret:book-record-production/app-store-ABC123",
};

test("release and validation use separate stores, secrets and allowlists", () => {
  const production = storeDeployment(release);
  assert.ok(production.secretArn);
  assert.equal(production.bundle, "jp.tsumihon.ios");
  assert.equal(production.environment, "Production");
  assert.equal(production.appAppleId, 6852963909);
  assert.deepEqual([...production.products], ["jp.tsumihon.study.monthly", "jp.tsumihon.study.yearly"]);
  const validation = storeDeployment({
    ...release,
    AWS_LAMBDA_FUNCTION_NAME: "book-record-validation-api",
    APP_STORE_ENVIRONMENT: "Sandbox",
    APP_STORE_SECRET_ARN: release.APP_STORE_SECRET_ARN.replace("production", "validation"),
  });
  assert.ok(validation.secretArn);
  assert.equal(validation.environment, "Sandbox");
  assert.deepEqual(validation.products, production.products);
  const dev = storeDeployment({
    AWS_LAMBDA_FUNCTION_NAME: "book-record-development-api",
    APP_STORE_ENVIRONMENT: "Sandbox",
    APP_STORE_SECRET_ARN: release.APP_STORE_SECRET_ARN.replace("production", "development"),
  });
  assert.ok(dev.secretArn);
  assert.equal(dev.bundle, "jp.tsumihon.ios.dev");
  assert.equal(dev.group, "22767051");
  for (const invalid of [
    { AWS_LAMBDA_FUNCTION_NAME: "other" },
    { APP_STORE_ENVIRONMENT: "Sandbox" },
    { APP_STORE_ENVIRONMENT: "Xcode" },
    { APP_STORE_GROUP_ID: "" },
    { APP_STORE_GROUP_ID: "22769108" },
    { APP_STORE_APPLE_ID: "6852963908" },
    { APP_STORE_APPLE_ID: undefined },
    { APP_STORE_GROUP_ID: dev.group },
    { APP_STORE_APPLE_ID: "6852816227" },
    { APP_STORE_SECRET_ARN: dev.secretArn },
    { APP_STORE_SECRET_ARN: validation.secretArn },
  ]) {
    assert.equal(storeDeployment({ ...release, ...invalid }).secretArn, undefined);
  }
});

test("unconfigured production stays off, configured development stays compatible", () => {
  assert.deepEqual(storePolicy(release), { enabled: false, purchases: false, limits: false });
  assert.deepEqual(storePolicy({ ...release, APP_STORE_ENABLED: "true" }),
    { enabled: true, purchases: false, limits: false });
  assert.deepEqual(storePolicy({
    AWS_LAMBDA_FUNCTION_NAME: "book-record-development-api",
    APP_STORE_ENABLED: "true",
  }), { enabled: true, purchases: true, limits: true });
});

test("sales pause preserves restores and access, rejects mixed purchases and leaves lists usable", async (t) => {
  Object.assign(process.env, release, {
    APP_STORE_ENABLED: "true",
    APP_STORE_PURCHASES_ENABLED: "false",
    STUDY_LIST_LIMITS_ENABLED: "false",
    COGNITO_USER_POOL_ID: "ap-northeast-1_test",
    COGNITO_CLIENT_ID: "local",
    COGNITO_DOMAIN: "https://example.invalid",
    DATABASE_URL: "postgres://unused.invalid/test",
  });
  const client = new PGlite();
  t.after(() => client.close());
  const local = drizzle(client);
  await migrate(local, { migrationsFolder: "./drizzle" });
  const [reader] = await local.insert(users).values({ cognitoSub: "fixture" }).returning();
  const { db } = await import("../src/db/index.js");
  t.mock.method(db, "select", local.select.bind(local));
  t.mock.method(db, "transaction", local.transaction.bind(local));
  t.mock.method(CognitoJwtVerifier.prototype, "verify", async () => ({
    sub: reader.cognitoSub, username: "Google_test",
  }));
  const { store, sandboxHealth } = await import("../src/services/appStore.js");
  const { membership, hasAccess } = await import("../src/services/membership.js");
  const { default: lists } = await import("../src/routes/readingLists.js");
  const now = Date.now();
  const purchase = {
    environment: "Production", bundleId: "jp.tsumihon.ios",
    productId: "jp.tsumihon.study.monthly", subscriptionGroupIdentifier: release.APP_STORE_GROUP_ID,
    type: "Auto-Renewable Subscription", inAppOwnershipType: "PURCHASED",
    appAccountToken: reader.id, originalTransactionId: "1", transactionId: "2",
    purchaseDate: now - 1000, expiresDate: now + 3600000,
  };
  let submitted = purchase;
  let appAppleId = Number(release.APP_STORE_APPLE_ID);
  const gateway = t.mock.method(store, "gateway", async () => ({
    group: release.APP_STORE_GROUP_ID,
    notification: async () => { throw new Error("unused"); },
    transaction: async (proof: string) => proof === "proof" ? submitted : purchase,
    renewal: async () => ({ ...purchase, autoRenewStatus: 1 }),
    statuses: async () => ({
      environment: "Production", bundleId: purchase.bundleId, appAppleId,
      data: [{ subscriptionGroupIdentifier: release.APP_STORE_GROUP_ID, lastTransactions: [{
        originalTransactionId: "1", status: 1,
        signedTransactionInfo: "signed", signedRenewalInfo: "renewal",
      }] }],
    }),
  }));
  assert.equal(await sandboxHealth(), "disabled");
  const free = await membership(reader.id);
  assert.equal(free.purchasesEnabled, false);
  assert.equal(free.listLimits, undefined);
  const create = () => lists.request("/", {
    method: "POST", headers: { Authorization: "Bearer local" },
    body: JSON.stringify({ title: "fixture" }),
  });
  const first = await create();
  assert.equal(first.status, 201);
  const listId = (await first.json()).id;
  for (let i = 1; i < 4; i++) assert.equal((await create()).status, 201);
  const catalog = await local.insert(books).values(
    Array.from({ length: 32 }, (_, i) => ({
      isbn: "fixture-" + i, title: "fixture", author: "fixture",
    })),
  ).returning();
  const shelf = await local.insert(userBooks).values(
    catalog.map((b) => ({ userId: reader.id, bookId: b.id, status: "READING" })),
  ).returning();
  const put = (i: number) => lists.request(
    "/" + listId + "/items/" + shelf[i].id + "?view=compact",
    { method: "PUT", headers: { Authorization: "Bearer local" } },
  );
  for (let i = 0; i < 31; i++) assert.equal((await put(i)).status, 200);
  assert.equal(gateway.mock.callCount(), 0);
  process.env.STUDY_LIST_LIMITS_ENABLED = "true";
  assert.equal((await create()).status, 403);
  assert.equal((await put(31)).status, 403);
  const retry = await put(30);
  assert.equal(retry.status, 200);
  assert.equal((await retry.json()).items.length, 31);
  assert.equal((await membership(reader.id)).listLimits?.lists, 3);
  for (const invalid of [
    { environment: "Sandbox" },
    { environment: "Xcode" },
    { bundleId: "jp.tsumihon.ios.dev" },
    { productId: "jp.tsumihon.ios.dev.study.monthly" },
    { subscriptionGroupIdentifier: "22767051" },
  ]) {
    submitted = { ...purchase, ...invalid };
    await assert.rejects(membership(reader.id, "proof"), { status: 400 });
  }
  submitted = purchase;
  appAppleId++;
  await assert.rejects(membership(reader.id, "proof"), { status: 503 });
  assert.equal((await local.select().from(studySubscriptions)).length, 0);
  appAppleId--;
  assert.ok(hasAccess(await membership(reader.id, "proof")));
  const restored = await membership(reader.id);
  assert.equal(restored.purchasesEnabled, false);
  assert.ok(hasAccess(restored));
  assert.equal((await create()).status, 201);
  assert.equal((await put(31)).status, 200);
  process.env.APP_STORE_PURCHASES_ENABLED = "true";
  process.env.STUDY_LIST_LIMITS_ENABLED = "false";
  const resumed = await membership(reader.id);
  assert.equal(resumed.purchasesEnabled, true);
  assert.equal(resumed.listLimits, undefined);
  assert.equal((await local.select().from(studySubscriptions)).length, 1);
});

test("V2 deliveries cannot grant access, replay a refund or cross environments", async (t) => {
  Object.assign(process.env, release, { APP_STORE_ENABLED: "true" });
  const { store, StoreError } = await import("../src/services/appStore.js");
  const { default: router } = await import("../src/routes/storeNotifications.js");
  const send = async (signedPayload: string) => (await router.request("/notifications", {
    method: "POST", body: JSON.stringify({ signedPayload }),
  })).status;
  const tx = {
    environment: "Production", bundleId: "jp.tsumihon.ios",
    productId: "jp.tsumihon.study.yearly", subscriptionGroupIdentifier: "22769109",
  };
  const data = {
    environment: tx.environment, bundleId: tx.bundleId,
    appAppleId: 6852963909, signedTransactionInfo: "inner",
  };
  const event = {
    version: "2.0", notificationType: "REFUND", notificationUUID: "fixture", data,
  };
  t.mock.method(store, "gateway", async () => ({
    group: tx.subscriptionGroupIdentifier,
    notification: async (jwt: string) => {
      if (jwt === "bad.sig.here") throw new StoreError(400);
      if (jwt === "temporary.verify.error") throw new Error();
      return event;
    },
    transaction: async () => tx,
    statuses: assert.fail, renewal: assert.fail, checkConnection: assert.fail,
  }));
  const ok = "test.signed.event";
  assert.equal(await send("malformed"), 400);
  assert.equal(await send("bad.sig.here"), 400);
  assert.equal(await send("temporary.verify.error"), 503);
  assert.equal(await send(ok), 204);
  assert.equal(await send(ok), 204);
  event.notificationType = "DID_RENEW";
  assert.equal(await send(ok), 204);
  tx.productId = "jp.tsumihon.ios.dev.study.monthly";
  assert.equal(await send(ok), 400);
  event.notificationType = "TEST";
  assert.equal(await send(ok), 204);
  data.environment = "Sandbox";
  assert.equal(await send(ok), 400);
  data.environment = "Production";
  data.appAppleId++;
  assert.equal(await send(ok), 400);
  process.env.APP_STORE_ENABLED = "false";
  assert.equal(await send(ok), 404);
});
