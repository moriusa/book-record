import { Hono } from "hono";
import {
  JwtBaseError,
  JwtExpiredError,
  JwtNotBeforeError,
  JwtInvalidAudienceError,
  JwtInvalidIssuerError,
  JwtInvalidSignatureAlgorithmError,
  JwtInvalidSignatureError,
  JwtParseError,
  JwtWithoutValidKidError,
  KidNotFoundInJwksError,
  FetchError,
  JwksValidationError,
  JwkValidationError,
  WaitPeriodNotYetEndedJwkError,
} from "aws-jwt-verify/error";
import {
  appleVerifier,
  processAppleNotification,
} from "../services/appleNotifications.js";
import type { AppEnv } from "../types/hono.js";

// Error messages and failed assertions can contain claims. Only emit fixed labels.
function verificationFailure(error: unknown) {
  if (error instanceof JwtInvalidAudienceError) return "audience";
  if (error instanceof JwtInvalidIssuerError) return "issuer";
  if (error instanceof JwtInvalidSignatureError) return "signature";
  if (error instanceof JwtInvalidSignatureAlgorithmError) return "algorithm";
  if (error instanceof JwtParseError) return "jwt_format";
  if (error instanceof JwtExpiredError) return "expired";
  if (error instanceof JwtNotBeforeError) return "not_yet_valid";
  if (error instanceof JwtWithoutValidKidError) return "missing_key_id";
  if (error instanceof KidNotFoundInJwksError) return "unknown_key_id";
  if (error instanceof FetchError) return "key_fetch";
  if (error instanceof WaitPeriodNotYetEndedJwkError) return "key_wait";
  if (error instanceof JwksValidationError || error instanceof JwkValidationError)
    return "key_validation";
  return "verification_other";
}

const router = new Hono<AppEnv>();
router.post("/notifications", async (c) => {
  c.header("Cache-Control", "private, no-store");
  if (!appleVerifier) return c.body(null, 404);
  c.set("appleNotification", "invalid_body");
  const raw = await c.req.text();
  if (raw.length > 16384) return c.body(null, 400);
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return c.body(null, 400);
  }
  if (typeof input?.payload !== "string" || !input.payload)
    return c.body(null, 400);
  let claims;
  try {
    claims = await appleVerifier.verify(input.payload);
  } catch (error) {
    c.set("appleNotification", verificationFailure(error));
    if (
      error instanceof FetchError ||
      error instanceof JwksValidationError ||
      error instanceof JwkValidationError ||
      error instanceof WaitPeriodNotYetEndedJwkError ||
      !(error instanceof JwtBaseError)
    )
      return c.body(null, 503);
    return c.body(null, 401);
  }
  try {
    const result = await processAppleNotification(claims);
    // The verifier accepts overlapping arrays, but appleEvent requires one string.
    c.set(
      "appleNotification",
      result === "invalid_event" && Array.isArray(claims.aud)
        ? "audience_array"
        : result,
    );
    return c.body(null, result === "invalid_event" ? 400 : 200);
  } catch {
    c.set("appleNotification", "processing_error");
    return c.body(null, 503);
  }
});
export default router;
