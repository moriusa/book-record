import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { FetchError } from "aws-jwt-verify/error";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { appleRevocations, users } from "../src/db/schema.js";
import { createAccessTokenVerifier } from "../src/middleware/accessToken.js";

const web = {
  COGNITO_USER_POOL_ID: "ap-northeast-1_TestPool",
  COGNITO_CLIENT_ID: "web",
};
const both = { ...web, COGNITO_IOS_CLIENT_ID: "ios" };

// Local keys keep the tests independent of AWS, production tokens and network access.
const { publicKey, privateKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
});
const kid = "local";
const issuer =
  "https://cognito-idp.ap-northeast-1.amazonaws.com/" +
  web.COGNITO_USER_POOL_ID;
function token(clientId: string, claims = {}) {
  const data = [
    { alg: "RS256", kid },
    {
      iss: issuer,
      sub: "same-reader",
      client_id: clientId,
      token_use: "access",
      exp: Math.floor(Date.now() / 1000) + 300,
      ...claims,
    },
  ]
    .map((value) => Buffer.from(JSON.stringify(value)).toString("base64url"))
    .join(".");
  return (
    data +
    "." +
    sign("sha256", Buffer.from(data), privateKey).toString("base64url")
  );
}

function verifier(env: NodeJS.ProcessEnv) {
  const instance = createAccessTokenVerifier(env);
  const { n, e } = publicKey.export({ format: "jwk" });
  assert.ok(n && e);
  instance.cacheJwks({
    keys: [{ n, e, kty: "RSA", kid, alg: "RS256" }],
  });
  return instance;
}

test("distribution and development pools reject all cross-environment access tokens", async () => {
  for (const stage of ["Development", "Production"]) {
    const auth = verifier({
      COGNITO_USER_POOL_ID: "ap-northeast-1_" + stage,
      COGNITO_CLIENT_ID: "web" + stage,
      COGNITO_IOS_CLIENT_ID: stage,
    });
    for (const source of ["Development", "Production"]) {
      const iss = issuer.replace("TestPool", source);
      if (source === stage) {
        assert.equal((await auth.verify(token(source, { iss }))).sub, "same-reader");
        await assert.rejects(auth.verify(token("beta", { iss })));
      } else {
        await assert.rejects(auth.verify(token(source, { iss })));
        await assert.rejects(auth.verify(token(stage, { iss })));
      }
    }
  }
});

test("only the development verifier allows a separate TestFlight client", async () => {
  const env = { ...both, AWS_LAMBDA_FUNCTION_NAME: "book-record-development-api",
    COGNITO_TESTFLIGHT_CLIENT_ID: "beta" };
  const auth = verifier(env);
  for (const id of ["beta", "web", "ios"])
    assert.equal((await auth.verify(token(id))).client_id, id);
  await assert.rejects(auth.verify(token("other")));
  await assert.rejects(auth.verify(token("beta", { token_use: "id" })));
  assert.throws(() => verifier({ ...env, AWS_LAMBDA_FUNCTION_NAME: "book-record-production-api" }));
  assert.throws(() => verifier({ ...env, COGNITO_TESTFLIGHT_CLIENT_ID: "ios" }));
});

test("without an iOS client only Web access tokens are accepted", async () => {
  for (const env of [web, { ...web, COGNITO_IOS_CLIENT_ID: " " }]) {
    const auth = verifier(env);
    assert.equal((await auth.verify(token("web"))).sub, "same-reader");
    await assert.rejects(auth.verify(token("ios")), /client id/i);
  }
});

test("Web and iOS use the same subject, with client, issuer and access token checks", async () => {
  const auth = verifier(both);
  for (const id of ["web", "ios"]) {
    assert.equal((await auth.verify(token(id))).sub, "same-reader");
  }
  await assert.rejects(auth.verify(token("unknown")), /client id/i);
  await assert.rejects(
    auth.verify(token("ios", { iss: issuer + "Other" })),
    /issuer/i,
  );
  await assert.rejects(
    auth.verify(token("ios", { token_use: "id", aud: "ios" })),
    /token use/i,
  );
  await assert.rejects(auth.verify(token("web", { exp: 1 })), /expired/i);
});

test("iOS never replaces required Web settings", () => {
  assert.throws(
    () => verifier({ ...both, COGNITO_CLIENT_ID: "" }),
    /COGNITO_CLIENT_ID/,
  );
  assert.throws(
    () => verifier({ ...both, COGNITO_USER_POOL_ID: "" }),
    /COGNITO_USER_POOL_ID/,
  );
});

test("profile reads enforce the production authorization contract", async (t) => {
  Object.assign(process.env, both, {
    AWS_LAMBDA_FUNCTION_NAME: "local-test",
    DATABASE_URL: "postgres://127.0.0.1:1/unused",
    DOTENV_CONFIG_PATH: "no-test-env-file",
    CORS_ORIGIN: "https://site.invalid",
    COGNITO_DOMAIN: "https://login.invalid",
    APPLE_NOTIFICATION_AUDIENCE: "local.test",
  });
  const client = new PGlite();
  t.after(() => client.close());
  const local = drizzle(client);
  await migrate(local, { migrationsFolder: "./drizzle" });
  const [owner, other] = await local
    .insert(users)
    .values([{ cognitoSub: "same-reader" }, { cognitoSub: "other-reader" }])
    .returning();
  const { db } = await import("../src/db/index.js");
  const { default: app } = await import("../src/index.js");
  const reads = t.mock.method(db, "select", local.select.bind(local));
  const auth = verifier(both);
  // Run the real verifier with local signing keys. Never fetch JWKS or userInfo.
  const verify = t.mock.method(
    CognitoJwtVerifier.prototype,
    "verify",
    auth.verify.bind(auth),
  );
  const network = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("unexpected network request");
  });
  const logs: string[] = [];
  for (const level of ["info", "error"] as const)
    t.mock.method(console, level, (line: string) => logs.push(String(line)));

  async function lookup(id: string, authorization?: string, method = "GET") {
    const headers = new Headers({ Origin: "https://site.invalid" });
    if (authorization) headers.set("Authorization", authorization);
    const response = await app.request("/users/" + id, { method, headers });
    assert.equal(
      response.headers.get("access-control-allow-origin"),
      "https://site.invalid",
    );
    if (method !== "OPTIONS")
      assert.equal(response.headers.get("cache-control"), "private, no-store");
    return {
      status: response.status,
      data: method === "GET" ? await response.json() : await response.text(),
    };
  }
  const bearer = (claims = {}) => "Bearer " + token("web", claims);
  const valid = bearer();
  for (const value of [
    undefined,
    "Basic invalid",
    "Bearer invalid",
    bearer({ exp: 1 }),
    bearer({ exp: undefined }),
    bearer({ sub: undefined }),
    bearer({ sub: "  " }),
    bearer({ sub: 1 }),
    bearer({ iss: issuer + "Other" }),
    bearer({ token_use: "id", aud: "web" }),
    "Bearer " + token("unknown"),
    bearer({ username: "SignInWithApple_test", auth_time: 1, exp: undefined }),
  ]) {
    assert.deepEqual(await lookup(owner.id, value), {
      status: 401,
      data: { code: "AUTH_REQUIRED" },
    });
  }
  assert.equal((await lookup(owner.id, undefined, "HEAD")).status, 401);
  assert.equal((await lookup(owner.id, undefined, "OPTIONS")).status, 204);
  assert.equal(reads.mock.callCount(), 0);

  const denied = { status: 404, data: { code: "ACCOUNT_NOT_FOUND" } };
  const second = "Bearer " + token("ios", { sub: other.cognitoSub });
  const answers = await Promise.all([
    lookup(owner.id, valid),
    lookup(other.id, valid),
    lookup(owner.id, second),
    lookup(other.id, second),
  ]);
  assert.deepEqual(
    answers.map((answer) => answer.status),
    [200, 404, 404, 200],
  );
  assert.equal(answers[0].data.id, owner.id);
  assert.equal(answers[3].data.id, other.id);
  assert.deepEqual(answers[1], denied);
  assert.deepEqual(await lookup("absent", valid), denied);
  assert.deepEqual(
    await lookup(owner.id, bearer({ sub: "unregistered" })),
    denied,
  );
  assert.equal((await lookup(other.id, valid, "HEAD")).status, 404);

  const { digest } = await import("../src/services/accountDeletion.js");
  await local.insert(appleRevocations).values({
    subjectKey: digest("test"),
    revokedThrough: new Date(2000),
  });
  const revoked = bearer({ username: "SignInWithApple_test", auth_time: 1 });
  assert.equal((await lookup(owner.id, revoked)).status, 401);

  const unavailable = { status: 503, data: { code: "SERVICE_UNAVAILABLE" } };
  reads.mock.mockImplementationOnce(() => {
    throw new Error("private-db-error");
  });
  assert.deepEqual(await lookup(owner.id, valid), unavailable);
  verify.mock.mockImplementationOnce(async () => {
    throw new FetchError("https://keys.invalid", "private-jwks-error");
  });
  assert.deepEqual(await lookup(owner.id, valid), unavailable);
  assert.equal(network.mock.callCount(), 0);
  assert.equal((await local.select().from(users)).length, 2);
  for (const value of [
    owner.id,
    other.id,
    "same-reader",
    "private-db-error",
    "private-jwks-error",
    valid.slice(7),
  ])
    assert.ok(!logs.join("\n").includes(value));
});
