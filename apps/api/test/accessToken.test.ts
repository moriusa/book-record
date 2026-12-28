import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { test } from "node:test";
import { createAccessTokenVerifier } from "../src/middleware/accessToken.js";

const web = {
  COGNITO_USER_POOL_ID: "ap-northeast-1_TestPool",
  COGNITO_CLIENT_ID: "web",
};
const both = { ...web, COGNITO_IOS_CLIENT_ID: "ios" };

// Local keys keep the tests independent of AWS, production tokens and network access.
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const kid = "local";
const issuer = "https://cognito-idp.ap-northeast-1.amazonaws.com/" + web.COGNITO_USER_POOL_ID;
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
  ].map(value => Buffer.from(JSON.stringify(value)).toString("base64url")).join(".");
  return data + "." + sign("sha256", Buffer.from(data), privateKey).toString("base64url");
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
  await assert.rejects(auth.verify(token("ios", { iss: issuer + "Other" })), /issuer/i);
  await assert.rejects(auth.verify(token("ios", { token_use: "id", aud: "ios" })), /token use/i);
  await assert.rejects(auth.verify(token("web", { exp: 1 })), /expired/i);
});

test("iOS never replaces required Web settings", () => {
  assert.throws(() => verifier({ ...both, COGNITO_CLIENT_ID: "" }), /COGNITO_CLIENT_ID/);
  assert.throws(() => verifier({ ...both, COGNITO_USER_POOL_ID: "" }), /COGNITO_USER_POOL_ID/);
});
