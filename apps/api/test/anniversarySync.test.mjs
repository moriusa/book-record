// Same opt-in as reading.test.mjs. Synthetic, ephemeral local database only.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { CognitoJwtVerifier } from "aws-jwt-verify";

test("anniversary API on isolated PostgreSQL", { skip: !process.env.TEST_PG_PORT }, async (t) => {
  const port = Number(process.env.TEST_PG_PORT);
  assert.ok(Number.isInteger(port) && port > 0 && port < 65536);
  const name = "test_dates_" + randomUUID().replaceAll("-", "");
  const admin = new pg.Client({ host: "127.0.0.1", port, database: "postgres" });
  await admin.connect();
  await admin.query("CREATE DATABASE " + name);
  let pool;
  t.after(async () => {
    await pool?.end();
    await admin.query("DROP DATABASE " + name);
    await admin.end();
  });
  Object.assign(process.env, {
    DATABASE_URL: "postgresql://127.0.0.1:" + port + "/" + name,
    AWS_LAMBDA_FUNCTION_NAME: "book-record-development-api",
    APP_STORE_ENABLED: "true",
    APP_STORE_ENVIRONMENT: "Sandbox",
    COGNITO_DOMAIN: "https://invalid.test",
    COGNITO_USER_POOL_ID: "ap-northeast-1_local",
    COGNITO_CLIENT_ID: "web",
    COGNITO_IOS_CLIENT_ID: "ios",
    COGNITO_TESTFLIGHT_CLIENT_ID: "beta",
  });
  const { db } = await import("../src/db/index.ts");
  pool = db.$client;
  const query = async (sql, args) => (await pool.query(sql, args)).rows;
  assert.equal((await query("select current_database() db"))[0].db, name);
  await migrate(db, { migrationsFolder: fileURLToPath(new URL("../drizzle", import.meta.url)) });
  const { storeFor } = await import("../src/services/appStore.ts");
  const { default: router } = await import("../src/routes/membership.ts");
  const { handleError } = await import("../src/middleware/requestLog.ts");
  router.onError(handleError);
  t.mock.method(CognitoJwtVerifier.prototype, "verify", async (token) => ({
    client_id: token,
    sub: token === "other" ? "other" : "reader",
    username: "Google_reader",
  }));
  const [{ id: user }] = await query(
    "insert into users(cognito_sub) values ('reader') returning id",
  );
  const [{ id: other }] = await query(
    "insert into users(cognito_sub) values ('other') returning id",
  );
  const request = async (path, input, token = "ios", status = 200) => {
    const res = await router.request(path, {
      method: input ? "POST" : "GET",
      headers: {
        ...(token && { authorization: "Bearer " + token }),
        "content-type": "application/json",
      },
      body: input && JSON.stringify(input),
    });
    assert.equal(res.status, status);
    assert.equal(res.headers.get("cache-control"), "private, no-store");
    return res.json();
  };
  const sync = (through, token, status) => request("/anniversaries", { through }, token, status);
  const proof = { signedTransaction: "apple.signed.tx" };
  const day = 86400000;
  const start = Date.parse("2022-01-01T12:30:00+09:00");
  const at = (d) => Date.parse("2022-01-01T00:00:00+09:00") + day * (d - 1);
  const gifts = (token = "ios", status = 200) =>
    request("/anniversaries/gifts", undefined, token, status);
  const rows = () =>
    query("select * from study_anniversaries where user_id=$1 order by environment,bundle_id,day", [
      user,
    ]);
  const setup = (beta) => {
    const { store, bundle } = storeFor(beta);
    const id = beta ? "22" : "11";
    const group = beta ? "22769109" : "22767051";
    const product = beta ? "jp.tsumihon.study" : bundle + ".study";
    const env = { environment: "Sandbox", bundleId: bundle };
    const trial = {
      ...env,
      originalTransactionId: id,
      transactionId: id + "1",
      appAccountToken: user,
      productId: product + ".monthly",
      subscriptionGroupIdentifier: group,
      inAppOwnershipType: "PURCHASED",
      type: "Auto-Renewable Subscription",
      purchaseDate: start,
      expiresDate: start + day * 30,
      offerType: 1,
      offerDiscountType: "FREE_TRIAL",
    };
    const current = {
      ...trial,
      transactionId: id + "2",
      productId: product + ".yearly",
      purchaseDate: trial.expiresDate,
      expiresDate: at(181),
      offerType: undefined,
      offerDiscountType: undefined,
    };
    const flags = { status: 2, calls: 0, trial, current };
    const gateway = {
      group,
      history: async (original, revision) => {
        assert.equal(original, id);
        flags.calls++;
        if (flags.empty) return { ...env, signedTransactions: ["other"], hasMore: false };
        if (revision === null)
          return { ...env, signedTransactions: ["other", "trial"], hasMore: true, revision: "p2" };
        assert.equal(revision, "p2");
        if (flags.fail) throw new Error("incomplete");
        if (flags.race) await flags.race();
        return {
          ...env,
          signedTransactions: flags.prev ? ["prev", "last"] : ["last"],
          hasMore: false,
        };
      },
      transaction: async (signed) => {
        if (signed === "other")
          return { ...trial, originalTransactionId: "99", appAccountToken: other };
        if (signed === "trial") return trial;
        if (signed === "prev") return flags.prev;
        if (flags.badSignature) throw new Error("invalid signature");
        return current;
      },
      renewal: async () => ({
        ...current,
        autoRenewStatus: 1,
        gracePeriodExpiresDate: flags.grace,
      }),
      statuses: async (original) => ({
        ...env,
        data: [
          {
            subscriptionGroupIdentifier: group,
            lastTransactions: [
              {
                originalTransactionId: original,
                status: flags.status,
                signedTransactionInfo: "last",
                signedRenewalInfo: "renewal",
              },
            ],
          },
        ],
      }),
    };
    t.mock.method(store, "gateway", async () => gateway);
    return flags;
  };
  const ios = setup(false),
    beta = setup(true);

  await t.test("auth, strict input, no active store or no links", async () => {
    await sync(1, "", 401);
    for (const value of [0, -1, 2, 30.5, 731, "30", null, [], {}]) await sync(value, "ios", 400);
    for (const key of ["userId", "earnedAt", "earnedOn", "purchaseId", "transactions", "state"])
      await request("/anniversaries", { through: 1, [key]: "untrusted" }, "ios", 400);
    await request("/anniversaries?userId=x", { through: 1 }, "ios", 400);
    assert.deepEqual(await sync(1), { recorded: false });
    process.env.APP_STORE_ENABLED = "false";
    assert.deepEqual(await sync(1), { recorded: false });
    assert.equal((await request("/")).anniversaryDates, undefined);
    process.env.APP_STORE_ENABLED = "true";
    assert.deepEqual((await request("/", proof)).anniversaryDates, {});
    assert.deepEqual((await request("/", proof, "beta")).anniversaryDates, {});
    assert.deepEqual(await sync(365), { recorded: false });
    assert.deepEqual(await rows(), []);
  });

  await t.test(
    "partial Apple pages, unverified data and reader link races cannot persist dates",
    async () => {
      await gifts("", 401);
      assert.deepEqual(await gifts(), { giftDays: [] });
      for (const key of ["fail", "badSignature", "empty"]) {
        ios[key] = true;
        await sync(1, "ios", 503);
        ios[key] = false;
      }
      for (const [key, value] of Object.entries({
        appAccountToken: other,
        bundleId: "wrong",
        environment: "Production",
        productId: "other",
        subscriptionGroupIdentifier: "wrong",
        inAppOwnershipType: "FAMILY_SHARED",
        purchaseDate: 0,
        expiresDate: start,
      })) {
        const original = ios.trial[key];
        ios.trial[key] = value;
        await sync(1, "ios", 503);
        ios.trial[key] = original;
      }
      ios.race = async () => {
        await query(
          "begin; set local lock_timeout='200ms'; select id from users for update; commit",
        );
        await query(
          "insert into study_subscriptions(user_id,environment,original_transaction_id) values ($1,'Sandbox','1234')",
          [user],
        );
      };
      await sync(1, "ios", 503);
      ios.race = undefined;
      assert.equal(
        (
          await query(
            "delete from study_subscriptions where original_transaction_id='1234' returning 1",
          )
        ).length,
        1,
      );
      assert.deepEqual(await rows(), []);
    },
  );

  await t.test(
    "first dates predate the DB and already saved upper tiers do not block lower tiers",
    async () => {
      const expected = {
        recorded: true,
        anniversaryDates: {
          1: "2022-01-01",
          30: "2022-01-30",
          100: "2022-04-10",
          180: "2022-06-29",
        },
      };
      await query(
        "insert into study_anniversaries values ($1,'Sandbox','jp.tsumihon.ios.dev',180,$2)",
        [user, new Date(at(180))],
      );
      assert.deepEqual(await gifts(), { giftDays: [180] });
      assert.equal((await rows()).length, 1);
      assert.deepEqual(await Promise.all([sync(180), sync(180)]), [expected, expected]);
      assert.deepEqual(await sync(100), expected);
      assert.equal((await rows()).length, 4);
      assert.equal((await request("/")).state, "expired");
      assert.deepEqual((await request("/", proof)).anniversaryDates, expected.anniversaryDates);
      ios.prev = { ...ios.current };
      ios.current.transactionId = "113";
      ios.current.purchaseDate = at(300);
      ios.current.expiresDate = at(601);
      assert.deepEqual((await sync(270)).anniversaryDates, {
        ...expected.anniversaryDates,
        270: "2023-07-23",
      });
    },
  );

  await t.test(
    "free trial, monthly to yearly, exact first instant, app, account and environment separation",
    async () => {
      await query(
        `insert into study_anniversaries values
      ($1,'Production','jp.tsumihon.ios',730,now()),($2,'Sandbox','jp.tsumihon.ios.dev',1,now())`,
        [user, other],
      );
      assert.deepEqual((await request("/", undefined, "beta")).anniversaryDates, {});
      const expected = { 1: "2022-01-01", 30: "2022-01-30", 100: "2022-04-10", 180: "2022-06-29" };
      assert.deepEqual((await sync(1, "beta")).anniversaryDates, expected);
      assert.deepEqual((await request("/", proof, "beta")).anniversaryDates, expected);
      assert.equal((await rows()).find((r) => r.day === 1).earned_at.getTime(), start);
      assert.equal((await request("/")).anniversaryDates["1"], "2022-01-01");
      assert.equal((await request("/")).anniversaryDates["730"], undefined);
      assert.deepEqual(await sync(1, "other"), { recorded: false });
      assert.equal((await request("/", undefined, "other")).state, "free");
      assert.equal((await request("/", undefined, "other")).anniversaryDates, undefined);
      await request("/seals", {}, "other", 400);
      const seals = await router.request("/seals", {
        method: "POST",
        headers: { authorization: "Bearer other" },
      });
      assert.equal(seals.status, 403);
    },
  );

  await t.test(
    "revocations excluded, verified grace, failed writes and reads preserve access",
    async () => {
      const before = await rows();
      beta.status = 5;
      beta.current.expiresDate = at(600);
      assert.deepEqual(await sync(365, "beta"), { recorded: false });
      assert.equal((await request("/", undefined, "beta")).anniversaryDates, undefined);
      beta.status = 2;
      beta.current.revocationDate = at(400);
      assert.deepEqual(await sync(365, "beta"), { recorded: false });
      assert.deepEqual(await rows(), before);
      delete beta.current.revocationDate;
      beta.status = 4;
      beta.current.expiresDate = Date.now() - day;
      beta.grace = Date.now() + day;
      await query(
        "alter table study_anniversaries add constraint simulate_failure check(day <> 365) not valid",
      );
      await sync(365, "beta", 503);
      assert.deepEqual(await rows(), before);
      assert.equal((await request("/", proof, "beta")).state, "grace");
      await query("alter table study_anniversaries drop constraint simulate_failure");
      await query("alter table study_anniversaries rename to temporarily_offline");
      try {
        for (const p of [undefined, proof]) {
          const response = await request("/", p, "beta");
          assert.equal(response.state, "grace");
          assert.ok(!("anniversaryDates" in response));
        }
      } finally {
        await query("alter table temporarily_offline rename to study_anniversaries");
      }
      beta.trial.revocationDate = start + day;
      const periods = await storeFor(true).verifiedPeriods(user, ["22"]);
      assert.deepEqual(periods, [
        { start: beta.current.purchaseDate, end: Math.floor(beta.grace / 1000) * 1000 },
      ]);
      const saved = (await sync(730, "beta")).anniversaryDates;
      assert.equal(Object.keys(saved).length, 10);
      assert.equal(saved[1], "2022-01-01");
    },
  );

  await t.test(
    "gifts require both saved milestones and complete verified history, without writes",
    async () => {
      const before = await rows();
      assert.deepEqual(await gifts("beta"), { giftDays: [180, 365, 540, 730] });
      assert.deepEqual(await gifts(), { giftDays: [180] });
      assert.deepEqual(await gifts("other"), { giftDays: [] });
      beta.fail = true;
      await gifts("beta", 503);
      beta.fail = false;
      beta.status = 5;
      assert.deepEqual(await gifts("beta"), { giftDays: [] });
      beta.status = 2;
      beta.current.revocationDate = at(500);
      assert.deepEqual(await gifts("beta"), { giftDays: [] });
      delete beta.current.revocationDate;
      beta.current.expiresDate = beta.current.purchaseDate + day * 400;
      assert.deepEqual(await gifts("beta"), { giftDays: [180, 365] });
      assert.equal((await request("/", undefined, "beta")).state, "expired");
      assert.deepEqual(await rows(), before);
    },
  );

  await t.test(
    "store disabled retains saved data; deleting the owner cascades only their rows",
    async () => {
      const before = await rows();
      process.env.APP_STORE_ENABLED = "false";
      assert.deepEqual(await sync(180), { recorded: false });
      assert.deepEqual(await gifts(), { giftDays: [] });
      assert.equal((await request("/")).anniversaryDates, undefined);
      assert.deepEqual(await rows(), before);
      process.env.APP_STORE_ENABLED = "true";
      assert.equal((await request("/")).anniversaryDates["180"], "2022-06-29");
      await query("delete from users where id=$1", [user]);
      assert.deepEqual(await rows(), []);
      assert.equal(
        (await query("select 1 from study_anniversaries where user_id=$1", [other])).length,
        1,
      );
    },
  );
});
