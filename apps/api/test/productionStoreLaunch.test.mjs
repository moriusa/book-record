// Run with node --import tsx --test test/productionStoreLaunch.test.mjs.
// No AWS CLI, Apple network calls, production state or real keys.
import assert from "node:assert/strict";
import { generateKeyPairSync, randomUUID, verify } from "node:crypto";
import test from "node:test";
import { AppStoreServerAPIClient, Environment } from "@apple/app-store-server-library";
import { checkOnce } from "../scripts/productionStoreProbe.mjs";
import { assertRuntime, nextStage, productionConfig } from "../scripts/productionStoreStage.mjs";

const arn = "arn:aws:secretsmanager:ap-northeast-1:000000000000:secret:book-record-production/app-store-ABC123";
const held = Object.freeze({
  api: true, worker: true, apple: true, schedule: true, deletion: true,
  alarm_topic_arn: "arn:aws:sns:ap-northeast-1:000000000000:fixture",
  purchases: false, limits: false,
});

test("verify, sell and pause only change intended fields", () => {
  const ready = nextStage("verify", held, arn);
  assert.deepEqual(ready, { ...held, store_secret_arn: arn });
  const live = nextStage("sell", ready, arn);
  assert.deepEqual(live, { ...ready, purchases: true });
  assert.deepEqual(nextStage("pause", live, arn), ready);
  assert.throws(() => nextStage("sell", held, arn));
  assert.throws(() => nextStage("verify", live, arn));
  assert.throws(() => nextStage("sell", { ...ready, limits: true }, arn));
  for (const other of [
    arn.replace("production", "development"),
    arn.replace("000000000000", "000000000001"),
    arn.replace("ap-northeast-1", "ap-southeast-1"),
  ]) assert.throws(() => nextStage("verify", held, other));
});

test("stale inputs, wrong Lambda and mixed configuration fail before reading a key", () => {
  const ready = nextStage("verify", held, arn);
  const live = {
    state: "Active", status: "Successful", sha: "zip", deletion: "true",
    role: "arn:aws:iam::000000000000:role/book-record-production-study-api",
    secret: arn, store: "true", app: "6852963909", group: "22769109",
    env: "Production", sales: "false", limits: "false",
  };
  assertRuntime(live, ready, arn, "zip");
  assert.throws(() => assertRuntime(live, held, arn, "zip"));
  for (const bad of [{ env: "Sandbox" }, { role: "other" }, { sales: "true" },
    { sha: "stale" }, { limits: "true" }, { deletion: "false" }, { status: "InProgress" }])
    assert.throws(() => assertRuntime({ ...live, ...bad }, ready, arn, "zip"));
});

test("one history POST using the production parser and SDK, with an ephemeral key", async () => {
  Object.assign(process.env, productionConfig(held, arn));
  const { purchaseConfig, bundle } = await import("../src/services/appStore.ts");
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const fixture = {
    privateKey: privateKey.export({ type: "pkcs8", format: "pem" }).trim(),
    keyId: "FIXTURE123", issuerId: randomUUID(), subscriptionGroupId: "22769109",
  };
  const { pem, keyId, issuerId } = purchaseConfig(JSON.stringify(fixture));
  assert.throws(() => purchaseConfig(JSON.stringify({ ...fixture, subscriptionGroupId: "22767051" })));
  let calls = 0;
  class FakeTransport extends AppStoreServerAPIClient {
    async makeFetchRequest(path, query, method, body, headers) {
      calls++;
      assert.equal(this.urlBase, "https://api.storekit.apple.com");
      assert.equal(path, "/inApps/v1/notifications/history");
      assert.equal(method, "POST");
      assert.equal(query.toString(), "");
      const { startDate, endDate } = JSON.parse(body);
      assert.equal(endDate - startDate, 1000);
      assert.ok(endDate < Date.now());
      const [scheme, token] = headers.Authorization.split(" ");
      assert.equal(scheme, "Bearer");
      const [a, b, sig] = token.split(".");
      const header = JSON.parse(Buffer.from(a, "base64url").toString());
      const payload = JSON.parse(Buffer.from(b, "base64url").toString());
      assert.equal(header.alg, "ES256");
      assert.equal(header.kid, fixture.keyId);
      assert.equal(payload.iss, fixture.issuerId);
      assert.equal(payload.bid, "jp.tsumihon.ios");
      assert.equal(payload.aud, "appstoreconnect-v1");
      assert.equal(payload.exp - payload.iat, 300);
      assert.ok(verify("sha256", Buffer.from(a + "." + b),
        { key: publicKey, dsaEncoding: "ieee-p1363" }, Buffer.from(sig, "base64url")));
      return Response.json({ notificationHistory: [], hasMore: false });
    }
  }
  const api = new FakeTransport(pem, keyId, issuerId, bundle, Environment.PRODUCTION);
  assert.equal(await checkOnce(api, "--approved-history-once"), "history-accepted");
  assert.equal(calls, 1);
});

test("no fallback or retries on 401, ambiguous delivery or unknown operation", async () => {
  let attempts = 0;
  const api = {
    async getNotificationHistory() { attempts++; throw { httpStatusCode: 401 }; },
    async requestTestNotification() { attempts++; throw new Error("timeout"); },
  };
  await assert.rejects(checkOnce(api, "test"));
  assert.equal(attempts, 0);
  await assert.rejects(checkOnce(api, "--approved-history-once"));
  assert.equal(attempts, 1);
  await assert.rejects(checkOnce(api, "--approved-v2-test-once"));
  assert.equal(attempts, 2);
});

test("one TEST request, bounded read-only status polling", async () => {
  for (const delivered of [true, false]) {
    let posts = 0;
    let reads = 0;
    const result = await checkOnce({
      async requestTestNotification() { posts++; return { testNotificationToken: "fixture" }; },
      async getTestNotificationStatus(token) {
        assert.equal(token, "fixture");
        return { sendAttempts: ++reads === 2 && delivered ? [{ sendAttemptResult: "SUCCESS" }] : [] };
      },
    }, "--approved-v2-test-once", async () => {});
    assert.equal(posts, 1);
    assert.equal(reads, delivered ? 2 : 3);
    assert.equal(result, delivered ? "test-delivered-check-lambda-logs" : "test-unconfirmed-do-not-resend");
  }
});
