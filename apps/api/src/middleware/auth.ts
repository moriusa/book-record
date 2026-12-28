import { testFlightClient } from "../services/storeDeployment.js";
import {
  appleSessionAllowed,
  type AppleSessionCheck,
} from "../services/appleNotifications.js";
import type { MiddlewareHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import {
  JwtBaseError,
  FetchError,
  JwksValidationError,
  JwkValidationError,
  WaitPeriodNotYetEndedJwkError,
} from "aws-jwt-verify/error";
import { AppEnv } from "../types/hono.js";
import { getOrCreateUser } from "../services/user.js";
import { createAccessTokenVerifier } from "./accessToken.js";

const beta = testFlightClient(process.env);
const verifier = createAccessTokenVerifier(process.env);

export async function verifiedAccess(
  token: string,
  report?: (result: AppleSessionCheck) => void,
) {
  try {
    const claims = await verifier.verify(token);
    return (await appleSessionAllowed(claims, report)) ? claims : null;
  } catch (error) {
    if (
      error instanceof FetchError ||
      error instanceof JwksValidationError ||
      error instanceof JwkValidationError ||
      error instanceof WaitPeriodNotYetEndedJwkError
    ) {
      throw new HTTPException(503, { cause: error });
    }
    if (error instanceof JwtBaseError) return null;
    throw error;
  }
}

export const authMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  c.header("Cache-Control", "private, no-store");
  const authorization = c.req.header("Authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return c.json({ message: "Unauthorized" }, 401);
  }

  const token = authorization.slice("Bearer ".length);
  c.set("phase", "jwt");
  const start = Date.now();
  let payload;
  try {
    payload = await verifiedAccess(token, (result) => c.set("appleSession", result));
    if (!payload) return c.json({ message: "Unauthorized" }, 401);
  } finally {
    c.set("jwtMs", Date.now() - start);
  }
  c.set("testFlight", !!beta && payload.client_id === beta);
  c.set("phase", "user");
  const verified = Date.now();
  try {
    c.set(
      "user",
      await getOrCreateUser(payload, token, (phase) => c.set("phase", phase)),
    );
  } finally {
    c.set("userMs", Date.now() - verified);
  }
  c.set("phase", "handler");
  await next();
};
