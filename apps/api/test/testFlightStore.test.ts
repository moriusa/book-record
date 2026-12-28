import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { users, studySubscriptions } from "../src/db/schema.js";
import { test } from "node:test";

function configure() {
  Object.assign(process.env, {
    AWS_LAMBDA_FUNCTION_NAME: "book-record-development-api",
    APP_STORE_ENVIRONMENT: "Sandbox",
    COGNITO_TESTFLIGHT_CLIENT_ID: "testflight",
    COGNITO_CLIENT_ID: "web",
    COGNITO_IOS_CLIENT_ID: "ios",
    COGNITO_USER_POOL_ID: "ap-northeast-1_test",
    COGNITO_DOMAIN: "https://invalid.test",
    APP_STORE_ENABLED: "true",
    TESTFLIGHT_PURCHASES_ENABLED: "true",
    DATABASE_URL: "postgresql://localhost/unused",
  });
}

test("TestFlight accepts only distribution Sandbox transactions and notifications", async (t) => {
  configure();
  const { storeFor } = await import("../src/services/appStore.js");
  const { store, verifyStore, verifyStoreNotification } = storeFor(true);
  const purchase = {
    originalTransactionId: "1", transactionId: "2",
    environment: "Sandbox", bundleId: "jp.tsumihon.ios",
    productId: "jp.tsumihon.study.yearly", subscriptionGroupIdentifier: "22769109",
    type: "Auto-Renewable Subscription", inAppOwnershipType: "PURCHASED",
    appAccountToken: "reader", purchaseDate: Date.now() - 5000, expiresDate: Date.now() + 60000,
  };
  let submitted = purchase;
  let environment = "Sandbox";
  t.mock.method(store, "gateway", async () => ({
    group: "22769109",
    checkConnection: async () => {},
    transaction: async () => submitted,
    renewal: async () => ({ ...purchase, autoRenewStatus: 1 }),
    statuses: async () => ({
      environment, bundleId: purchase.bundleId,
      data: [{ subscriptionGroupIdentifier: "22769109", lastTransactions: [{
        originalTransactionId: "1", status: 1,
        signedTransactionInfo: "purchase", signedRenewalInfo: "renewal",
      }] }],
    }),
    notification: async () => ({
      notificationType: "TEST", notificationUUID: "fixture", version: "2.0",
      data: { environment, bundleId: purchase.bundleId },
    }),
  }));
  const submit = () => verifyStore("reader", [], "proof");
  assert.equal((await submit()).best.state, "active");
  assert.equal(await verifyStoreNotification("fixture"), "test");
  for (const invalid of [
    { environment: "Production" }, { environment: "Xcode" },
    { productId: "jp.tsumihon.ios.dev.study.yearly" },
    { subscriptionGroupIdentifier: "22767051" }, { bundleId: "jp.tsumihon.ios.dev" },
  ]) {
    submitted = { ...purchase, ...invalid };
    await assert.rejects(submit(), { status: 400 });
  }
  submitted = { ...purchase, appAccountToken: "another" };
  await assert.rejects(submit(), { status: 409 });
  submitted = purchase;
  environment = "Production";
  await assert.rejects(submit(), { status: 503 });
  await assert.rejects(verifyStoreNotification("fixture"), { status: 400 });
});

test("TestFlight renewal, replay and expiry use the latest signed status even during notification delivery", async (t) => {
  configure();
  const { storeFor } = await import("../src/services/appStore.js");
  const app = storeFor(true);
  const now = Date.now();
  const original = {
    originalTransactionId: "10", transactionId: "10", appAccountToken: "reader",
    bundleId: app.bundle, environment: "Sandbox", subscriptionGroupIdentifier: "22769109",
    productId: "jp.tsumihon.study.monthly", type: "Auto-Renewable Subscription",
    inAppOwnershipType: "PURCHASED", purchaseDate: now - 180_000, expiresDate: now,
  };
  const renewed = {
    ...original, transactionId: "11", purchaseDate: now, expiresDate: now + 180_000,
  };
  let status = 1;
  let autoRenewStatus = 1;
  let appAppleId = 6852963909;
  const statuses = t.mock.fn(async () => ({
    environment: "Sandbox", bundleId: app.bundle, appAppleId,
    data: [{ subscriptionGroupIdentifier: original.subscriptionGroupIdentifier,
      lastTransactions: [{ originalTransactionId: original.originalTransactionId,
        status, signedTransactionInfo: "latest", signedRenewalInfo: "renewal" }] }],
  }));
  t.mock.method(app.store, "gateway", async () => ({
    group: original.subscriptionGroupIdentifier,
    transaction: async (signed: string) => signed === "latest" ? renewed : original,
    renewal: async () => ({ ...renewed, autoRenewStatus }),
    statuses,
    notification: async (kind: string) => ({
      version: "2.0", notificationUUID: kind, notificationType: kind,
      data: { environment: "Sandbox", bundleId: app.bundle, appAppleId,
        signedTransactionInfo: kind === "DID_RENEW" ? "latest" : "original" },
    }),
    checkConnection: assert.fail,
  }));
  const restore = () => app.verifyStore("reader", ["10"], "original");
  const [result, delivery, repeat] = await Promise.all([
    restore(), app.verifyStoreNotification("DID_RENEW"), app.verifyStoreNotification("DID_RENEW"),
  ]);
  assert.equal(delivery, "verified");
  assert.equal(repeat, "verified");
  assert.equal(statuses.mock.callCount(), 1);
  assert.equal(result.original, "10");
  assert.equal(result.best.until, Math.floor(renewed.expiresDate / 1000));
  assert.equal(result.best.state, "active");
  await app.verifyStoreNotification("EXPIRED");
  assert.deepEqual(await restore(), result);
  autoRenewStatus = 0;
  assert.equal((await restore()).best.state, "ending");
  status = 2;
  await app.verifyStoreNotification("DID_RENEW");
  const expired = (await restore()).best;
  assert.equal(expired.state, "expired");
  assert.equal(app.entitled(expired), false);
  status = 5;
  assert.equal((await restore()).best.state, "revoked");
  status = 1;
  autoRenewStatus = 1;
  assert.equal((await restore()).best.state, "active");
  appAppleId = 6852816227;
  await assert.rejects(restore(), { status: 503 });
  await assert.rejects(app.verifyStoreNotification("DID_RENEW"), { status: 400 });
});

test("same reader, legacy Sandbox link, TestFlight purchase and independent restores", async (t) => {
  configure();
  const client = new PGlite();
  t.after(() => client.close());
  const local = drizzle(client);
  await migrate(local, { migrationsFolder: "./drizzle" });
  const [reader] = await local.insert(users).values({ cognitoSub: "same" }).returning();
  await local.insert(studySubscriptions).values({
    userId: reader.id, environment: "Sandbox", originalTransactionId: "11",
  });
  const { db } = await import("../src/db/index.js");
  t.mock.method(db, "select", local.select.bind(local));
  t.mock.method(db, "transaction", local.transaction.bind(local));
  t.mock.method(CognitoJwtVerifier.prototype, "verify", async (token: string) => ({
    client_id: token, sub: "same", username: "Google_reader",
  }));
  const { storeFor } = await import("../src/services/appStore.js");
  const { default: router } = await import("../src/routes/membership.js");
  const { default: notifications } = await import("../src/routes/storeNotifications.js");
  const { handleError } = await import("../src/middleware/requestLog.js");
  router.onError(handleError);
  for (const beta of [false, true]) {
    const { bundle, store } = storeFor(beta);
    const group = beta ? "22769109" : "22767051";
    const id = beta ? "22" : "11";
    const tx = {
      bundleId: bundle, productId: beta ? "jp.tsumihon.study.monthly" : "jp.tsumihon.ios.dev.study.yearly",
      subscriptionGroupIdentifier: group, appAccountToken: reader.id, originalTransactionId: id,
      environment: "Sandbox", transactionId: id, type: "Auto-Renewable Subscription",
      inAppOwnershipType: "PURCHASED", purchaseDate: Date.now()-1000, expiresDate: Date.now()+60000,
    };
    t.mock.method(store, "gateway", async () => ({
      group,
      notification: async () => ({
        version: "2.0", notificationUUID: "test", notificationType: "TEST",
        data: { bundleId: "jp.tsumihon.ios", environment: "Sandbox" },
      }),
      transaction: async (proof: string) => proof === "wrong.app.proof"
        ? { ...tx, bundleId: storeFor(!beta).bundle } : tx,
      renewal: async () => ({ ...tx, autoRenewStatus: 1 }),
      statuses: async (original: string) => {
        assert.equal(original, id);
        return { environment: "Sandbox", bundleId: bundle, data: [{
          subscriptionGroupIdentifier: group,
          lastTransactions: [{ originalTransactionId: id, status: 1,
            signedTransactionInfo: "tx", signedRenewalInfo: "renewal" }],
        }] };
      },
    }));
  }
  const api = async (id: string, signedTransaction?: string, status = 200) => {
    const response = await router.request("/?testFlight=true", {
      method: signedTransaction ? "POST" : "GET",
      headers: { authorization: "Bearer " + id, "content-type": "application/json" },
      body: signedTransaction && JSON.stringify({ signedTransaction }),
    });
    assert.equal(response.status, status);
    return response.json();
  };
  assert.equal((await api("testflight")).state, "free");
  assert.equal((await api("ios")).product, "jp.tsumihon.ios.dev.study.yearly");
  await api("testflight", "wrong.app.proof", 400);
  assert.equal((await api("testflight")).state, "free");
  for (let i = 0; i < 2; ++i)
    assert.equal((await api("testflight", "apple.signed.tx")).product, "jp.tsumihon.study.monthly");
  process.env.TESTFLIGHT_PURCHASES_ENABLED = "false";
  const [web, ios, beta] = await Promise.all(["web","ios","testflight"].map(id => api(id)));
  assert.equal(web.product, ios.product);
  assert.equal(ios.purchasesEnabled, true);
  assert.equal(beta.product, "jp.tsumihon.study.monthly");
  assert.equal(beta.purchasesEnabled, false);
  assert.equal((await api("testflight", "apple.signed.tx")).state, "active");
  const subscriptions = () => local.select().from(studySubscriptions)
    .orderBy(studySubscriptions.originalTransactionId);
  const rows = await subscriptions();
  assert.equal(rows.length, 2);
  assert.equal(rows.find(r => r.originalTransactionId === "11")?.bundleId, null);
  assert.equal(rows.find(r => r.originalTransactionId === "22")?.bundleId, "jp.tsumihon.ios");
  const notify = async (path: string) => (await notifications.request(path, {
    method: "POST", body: JSON.stringify({ signedPayload: "apple.test.event" }),
  })).status;
  assert.equal(await notify("/notifications"), 400);
  assert.equal(await notify("/notifications/testflight"), 204);

  // A transient DB failure must not turn an existing subscriber into a free user.
  t.mock.method(db, "select", () => {
    throw Object.assign(new Error(), { code: "08006" });
  });
  await api("testflight", undefined, 503);
  assert.deepEqual(await subscriptions(), rows);
});

for (const beta of [false, true]) {
  const channel = beta ? "TestFlight" : "Debug";
  test(`${channel} Sandbox TEST delivery is route-bound and has no settlement side effects`, async (t) => {
    configure();
    const { storeFor, StoreError } = await import("../src/services/appStore.js");
    const { default: router } = await import("../src/routes/storeNotifications.js");
    const { store, bundle } = storeFor(beta);
    const path = beta ? "/notifications/testflight" : "/notifications";
    const send = async (body: string) => router.request(`${path}?testFlight=${!beta}`, {
      method: "POST", headers: { "content-type": "application/json" }, body,
    });
    const data = { bundleId: bundle, environment: "Sandbox" };
    const verify = t.mock.fn(async (payload: string) => {
      if (payload === "bad.signed.event") throw new StoreError(400);
      if (payload === "temporary.verify.failure") throw new StoreError(503);
      return { version: "2.0", notificationUUID: "same-test", notificationType: "TEST", data };
    });
    t.mock.method(store, "gateway", async () => ({
      group: beta ? "22769109" : "22767051",
      notification: verify, transaction: assert.fail, renewal: assert.fail,
      statuses: assert.fail, checkConnection: assert.fail,
    }));
    for (const invalid of ["{", "{}", '{"signedPayload":"unsigned"}'])
      assert.equal((await send(invalid)).status, 400);
    assert.equal(verify.mock.callCount(), 0);
    const deliver = (signedPayload = "same.signed.event") => send(JSON.stringify({ signedPayload }));
    assert.equal((await deliver("bad.signed.event")).status, 400);
    assert.equal((await deliver("temporary.verify.failure")).status, 503);
    for (let i = 0; i < 2; i++) {
      const response = await deliver();
      assert.equal(response.status, 204);
      assert.equal(await response.text(), "");
    }
    data.environment = "Production";
    assert.equal((await deliver()).status, 400);
    data.environment = "Sandbox";
    data.bundleId = storeFor(!beta).bundle;
    assert.equal((await deliver()).status, 400);
  });
}
