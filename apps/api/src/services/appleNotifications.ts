import { JwtVerifier } from "aws-jwt-verify";
import type {
  CognitoAccessTokenPayload,
  JwtPayload,
} from "aws-jwt-verify/jwt-model";
import { eq, sql, lt } from "drizzle-orm";
import { db } from "../db/index.js";
import { appleRevocations } from "../db/schema.js";
import { digest } from "./accountDeletion.js";

const issuer = "https://appleid.apple.com";
const audience = process.env.APPLE_NOTIFICATION_AUDIENCE;
export const appleVerifier = audience
  ? JwtVerifier.create({
      issuer,
      audience,
      jwksUri: issuer + "/auth/keys",
    })
  : null;

// Apple examples use seconds, some send milliseconds. Never use receipt
// time as the cutoff: an old redelivery must not sign out a new login.
export function appleEvent(
  payload: JwtPayload,
  now = Math.floor(Date.now() / 1000),
) {
  const { iat, exp, aud, jti } = payload;
  if (
    !audience ||
    aud !== audience ||
    typeof jti !== "string" ||
    !jti.trim() ||
    typeof iat !== "number" ||
    !Number.isSafeInteger(iat) ||
    iat > now + 60 ||
    iat < now - 7 * 86400 ||
    (exp !== undefined && (!Number.isSafeInteger(exp) || exp <= now))
  )
    return null;
  let event: unknown = payload.events;
  if (typeof event === "string") {
    try {
      event = JSON.parse(event);
    } catch {
      return null;
    }
  }
  if (
    !event ||
    typeof event !== "object" ||
    !("type" in event) ||
    !("sub" in event) ||
    !("event_time" in event)
  )
    return null;
  const { type, sub, event_time: time } = event;
  if (
    typeof sub !== "string" ||
    !/^[-a-zA-Z0-9._]{1,255}$/.test(sub) ||
    typeof time !== "number" ||
    !Number.isSafeInteger(time)
  )
    return null;
  const seconds = time >= 1e12 ? Math.floor(time / 1000) : time;
  if (seconds <= 0 || seconds > iat + 60 || seconds > now + 60) return null;
  if (type === "email-enabled" || type === "email-disabled")
    return { type: "relay" as const };
  if (type !== "consent-revoked" && type !== "account-deleted") return null;
  return {
    type,
    subjectKey: digest(sub.toLowerCase()),
    revokedThrough: new Date(seconds * 1000),
  } as const;
}

// Refresh tokens on the iOS client live for 30 days. Keep a margin for
// the last access token. Cleanup also runs on notification delivery.
export async function purgeAppleRevocations() {
  await db
    .delete(appleRevocations)
    .where(lt(appleRevocations.revokedThrough, sql`now()-interval '32 days'`));
}
export async function processAppleNotification(payload: JwtPayload) {
  const event = appleEvent(payload);
  if (!event) return "invalid_event";
  if (event.type === "relay") return "relay";
  const { subjectKey, revokedThrough } = event;
  // Monotonic per-sub watermark makes duplicate and out-of-order JWTs
  // idempotent without storing the payload, jti or a second events table.
  const result = await db
    .insert(appleRevocations)
    .values({ subjectKey, revokedThrough })
    .onConflictDoUpdate({
      target: appleRevocations.subjectKey,
      set: { revokedThrough },
      setWhere: lt(appleRevocations.revokedThrough, revokedThrough),
    });
  await purgeAppleRevocations();
  // PostgreSQL reports zero rows for a duplicate or older event.
  const outcome = result.rowCount ? "applied" : "unchanged";
  return `${event.type}:${outcome}` as const;
}

export type AppleSessionCheck =
  | "not_applicable"
  | "invalid_claims"
  | "no_record"
  | "newer"
  | "revoked"
  | "lookup_error";

export async function appleSessionAllowed(
  token: CognitoAccessTokenPayload,
  report?: (result: AppleSessionCheck) => void,
) {
  if (!appleVerifier || !/^SignInWithApple_/i.test(token.username)) {
    report?.("not_applicable");
    return true;
  }
  const sub = token.username.slice("SignInWithApple_".length);
  if (!sub || !Number.isSafeInteger(token.auth_time)) {
    report?.("invalid_claims");
    return false;
  }
  const [record] = await db
    .select({ cutoff: appleRevocations.revokedThrough })
    .from(appleRevocations)
    .where(eq(appleRevocations.subjectKey, digest(sub.toLowerCase())))
    .catch((error: unknown) => {
      report?.("lookup_error");
      throw error;
    });
  const allowed = !record || token.auth_time * 1000 > record.cutoff.getTime();
  report?.(!record ? "no_record" : allowed ? "newer" : "revoked");
  return allowed;
}
