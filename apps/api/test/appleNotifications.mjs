import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { FetchError } from "aws-jwt-verify/error";

export async function testAppleNotifications(
  t,
  app,
  tokens,
  get,
  pool,
  logs,
  now,
) {
  const { appleVerifier } =
    await import("../src/services/appleNotifications.ts");
  const { privateKey, publicKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  appleVerifier.cacheJwks({
    keys: [
      {
        ...publicKey.export({ format: "jwk" }),
        kid: "apple-test",
        alg: "RS256",
      },
    ],
  });
  const event = { type: "consent-revoked", sub: "102", event_time: now - 60 };
  function signed(overrides = {}) {
    const data = [
      { kid: "apple-test", alg: "RS256" },
      {
        iss: "https://appleid.apple.com",
        aud: "jp.tsumihon.ios.dev",
        iat: now - 20,
        jti: "mock-apple-event",
        events: event,
        ...overrides,
      },
    ]
      .map((v) => Buffer.from(JSON.stringify(v)).toString("base64url"))
      .join(".");
    return (
      data +
      "." +
      sign("sha256", Buffer.from(data), privateKey).toString("base64url")
    );
  }
  async function send(payload) {
    const res = await app.request(
      "/auth/apple/notifications",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload }),
      },
      { requestContext: { requestId: "gateway-test" } },
    );
    assert.match(res.headers.get("cache-control"), /no-store/);
    assert.equal(await res.text(), "");
    return res.status;
  }
  const last = () => JSON.parse(logs.at(-1));
  const count = async () =>
    (await pool.query("select * from apple_revocations")).rowCount;
  await t.test("Apple diagnostics distinguish rejections without logging claims", async () => {
    const start = logs.length;
    for (const [payload, status, label] of [
      [null, 400, "invalid_body"],
      ["private-malformed", 401, "jwt_format"],
      [signed({ aud: "private-audience" }), 401, "audience"],
      [signed({ iss: "https://private-issuer.invalid" }), 401, "issuer"],
      [signed({ exp: now - 10 }), 401, "expired"],
      [signed({ nbf: now + 600 }), 401, "not_yet_valid"],
      [signed() + "abc", 401, "signature"],
      [signed({ events: "private-event" }), 400, "invalid_event"],
    ]) {
      assert.equal(await send(payload), status);
      assert.equal(last().appleNotification, label);
      assert.equal(last().gatewayRequestId, "gateway-test");
    }
    assert.equal(await count(), 0);
    assert.doesNotMatch(
      logs.slice(start).join(" "),
      /private-|jp\.tsumihon|appleid\.apple|mock-apple-event|eyJraWQi|failedAssertion/,
    );
  });
  await t.test("only the exact development primary App ID can revoke sessions", async () => {
    const start = logs.length;
    const primary = "jp.tsumihon.ios.dev";
    for (const aud of [
      undefined,
      "jp.tsumihon.ios.dev.auth",
      "jp.tsumihon.ios",
      "jp.tsumihon.ios.prod",
      "jp.tsumihon.ios.dev.other",
      "JP.TSUMIHON.IOS.DEV",
      ["jp.tsumihon.ios.dev.auth"],
    ]) {
      assert.equal(await send(signed({ aud })), 401);
      assert.equal(last().appleNotification, "audience");
    }
    for (const aud of [[primary], [primary, "jp.tsumihon.ios.dev.auth"]]) {
      assert.equal(await send(signed({ aud })), 400);
      assert.equal(last().appleNotification, "audience_array");
    }
    assert.equal(await count(), 0);
    assert.equal((await get("empty")).status, 200);
    assert.equal(last().appleSession, "no_record");
    assert.doesNotMatch(
      logs.slice(start).join(" "),
      /tsumihon|mock-apple-event|eyJraWQi/i,
    );
  });
  await t.test("key retrieval failures remain 503 with a fixed diagnostic", async (t) => {
    t.mock.method(appleVerifier, "verify", async () => {
      throw new FetchError("private-key-url", "private-fetch-message");
    });
    assert.equal(await send(signed()), 503);
    assert.equal(last().appleNotification, "key_fetch");
    assert.doesNotMatch(logs.at(-1), /private-|mock-apple-event/);
    assert.equal(await count(), 0);
  });
  await t.test("gateway correlation is scoped to development shelf reads", async () => {
    const read = async (path) => app.request(
      path,
      { headers: { Authorization: "Bearer empty" } },
      { requestContext: { requestId: "shelf-test" } },
    );
    assert.equal((await read("/books?include=stamps&sync=1")).status, 200);
    assert.equal(last().gatewayRequestId, "shelf-test");
    assert.equal(last().appleSession, "no_record");
    assert.doesNotMatch(logs.at(-1), /sync=|stamps|SignInWithApple|auth_time/);
    await read("/reading-lists");
    assert.equal(last().gatewayRequestId, undefined);
    assert.equal(last().appleSession, undefined);
    await get("primary");
    assert.equal(last().appleSession, "not_applicable");
  });
  await t.test(
    "invalid Apple JWTs and malformed events cannot revoke sessions",
    async () => {
      for (const changes of [
        { aud: "different" },
        { iss: "https://invalid.test" },
        { exp: now - 1 },
        { events: { ...event, type: "account-delete" } },
        { events: { ...event, event_time: now + 3600 } },
        { iat: now - 700000 },
        { jti: "" },
      ])
        assert.ok([400, 401].includes(await send(signed(changes))));
      assert.equal(await send(signed() + "abc"), 401);
      assert.equal(await send(null), 400);
      assert.equal(await count(), 0);
    },
  );
  await t.test(
    "relay preference changes leave books and sign-in alone",
    async () => {
      for (const type of ["email-enabled", "email-disabled"]) {
        assert.equal(
          await send(
            signed({
              events: JSON.stringify({
                ...event,
                type,
                email: "secret@example.invalid",
              }),
            }),
          ),
          200,
        );
        assert.equal(last().appleNotification, "relay");
      }
      assert.equal(await count(), 0);
      assert.equal((await get("empty")).status, 200);
    },
  );
  await t.test(
    "signed revocation fences old and refreshed Apple sessions only, reauthentication restores access",
    async () => {
      const signedPayload = signed();
      const reader = async () =>
        (await pool.query("select id from users where cognito_sub='empty'"))
          .rows[0].id;
      const original = await reader();
      const start = logs.length;
      assert.deepEqual(
        await Promise.all([send(signedPayload), send(signedPayload)]),
        [200, 200],
      );
      assert.equal(await count(), 1);
      assert.deepEqual(
        logs.slice(start).map((line) => JSON.parse(line).appleNotification).sort(),
        ["consent-revoked:applied", "consent-revoked:unchanged"],
      );
      tokens.refreshApple = {
        ...tokens.empty,
        iat: now,
        origin_jti: "refreshed",
      };
      tokens.newApple = { ...tokens.empty, auth_time: now - 1 };
      tokens.atCutoff = { ...tokens.empty, auth_time: event.event_time };
      for (const key of ["empty", "refreshApple", "atCutoff"]) {
        assert.equal((await get(key)).status, 401);
        assert.equal(last().appleSession, "revoked");
      }
      for (const key of ["primary", "relay", "newApple"])
        assert.equal((await get(key)).status, 200);
      assert.equal(last().appleSession, "newer");
      assert.equal(await reader(), original);
      assert.equal(
        await send(
          signed({
            jti: "prior",
            events: { ...event, event_time: now - 1000 },
          }),
        ),
        200,
      );
      assert.equal((await get("empty")).status, 401);
      assert.equal(
        await send(
          signed({
            iat: now,
            jti: "post",
            events: {
              ...event,
              type: "account-deleted",
              event_time: now * 1000,
            },
          }),
        ),
        200,
      );
      assert.equal((await get("newApple")).status, 401);
      assert.equal(await reader(), original);
      assert.equal(await count(), 1);
      assert.doesNotMatch(
        logs.join(" "),
        /mock-apple-event|secret@example|eyJraWQi/,
      );
    },
  );
}
