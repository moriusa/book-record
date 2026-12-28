import { randomBytes } from "node:crypto";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { db } from "../db/index.js";
import { verifiedAccess } from "../middleware/auth.js";
import { findUserBySub, getCognitoUserInfo } from "../services/user.js";
import {
  acceptDeletion,
  deletionFor,
  digest,
  receiptState,
} from "../services/accountDeletion.js";
import type { AppEnv } from "../types/hono.js";

const usersRouter = new Hono<AppEnv>();
usersRouter.use("*", async (c, next) => {
  c.header("Cache-Control", "private, no-store");
  await next();
});
const proofPattern = /^[a-f0-9]{64}$/;
const bearer = (header?: string) => header?.match(/^Bearer ([^\s]+)$/i)?.[1];

// A random receipt can only read a coarse status, even after local sign-out.
// Never put it in a URL, or use an old Cognito JWT as a receipt.
usersRouter.get("/me/deletion-status", async (c) => {
  const receipt = bearer(c.req.header("Authorization"));
  if (!receipt || !proofPattern.test(receipt))
    return c.json({ code: "AUTH_REQUIRED" }, 401);
  try {
    const state = await receiptState(receipt);
    if (!state) return c.json({ code: "RECEIPT_NOT_FOUND" }, 404);
    return c.json({
      status:
        state === "done"
          ? "deleted"
          : state === "blocked"
            ? "delayed"
            : "pending",
    });
  } catch {
    return c.json({ code: "DELETE_UNAVAILABLE" }, 503);
  }
});

async function active(token: string, sub: string) {
  try {
    return (await getCognitoUserInfo(token)).sub === sub;
  } catch (error) {
    if (error instanceof HTTPException && error.status === 401) return false;
    throw error;
  }
}

usersRouter.delete("/me", async (c) => {
  const token = bearer(c.req.header("Authorization"));
  if (!token) return c.json({ code: "AUTH_REQUIRED" }, 401);
  try {
    const primary = await verifiedAccess(token);
    if (!primary?.sub || !primary.username)
      return c.json({ code: "AUTH_REQUIRED" }, 401);
    const invalid = () => c.json({ code: "INVALID_REQUEST" }, 400);
    if (
      !/^application\/json(?:;|$)/i.test(c.req.header("Content-Type") ?? "") ||
      new URL(c.req.url).search
    )
      return invalid();
    const raw = await c.req.text();
    if (raw.length > 16384) return invalid();
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return invalid();
    }
    if (
      !body ||
      typeof body.confirmation !== "string" ||
      !body.confirmation ||
      Object.keys(body).some((k) => k !== "confirmation" && k !== "receipt") ||
      ("receipt" in body &&
        (typeof body.receipt !== "string" || !proofPattern.test(body.receipt)))
    )
      return invalid();

    const reauth = () => c.json({ code: "REAUTH_REQUIRED" }, 403);
    const other = await verifiedAccess(body.confirmation);
    if (!other) return reauth();
    if (
      other.sub !== primary.sub ||
      other.username !== primary.username ||
      other.client_id !== primary.client_id
    )
      return c.json({ code: "ACCOUNT_MISMATCH" }, 409);
    const now = Math.floor(Date.now() / 1000);
    if (
      !primary.origin_jti ||
      !other.origin_jti ||
      primary.origin_jti === other.origin_jti ||
      !Number.isInteger(primary.auth_time) ||
      !Number.isInteger(other.auth_time) ||
      other.auth_time <= primary.auth_time ||
      other.auth_time < now - 300 ||
      other.auth_time > now + 30
    )
      return reauth();

    const receipt: string = body.receipt ?? randomBytes(32).toString("hex");
    const receiptHash = digest(receipt);
    const respond = (job: { state: string; receiptHash: string }) => {
      const extra = job.receiptHash === receiptHash ? { receipt } : {};
      return job.state === "done"
        ? c.json({ status: "deleted", ...extra }, 200)
        : c.json({ status: "pending", ...extra }, 202);
    };
    // Replays only read an existing result and never enqueue a second deletion.
    const job = await deletionFor(db, primary.sub);
    if (job) return respond(job);
    if (
      process.env.ACCOUNT_DELETION_ENABLED !== "true" ||
      !/^(Google|SignInWithApple)_\S+$/i.test(primary.username)
    )
      return c.json({ code: "DELETE_UNAVAILABLE" }, 503);
    const [signedIn, confirmed] = await Promise.all([
      active(token, primary.sub),
      active(body.confirmation, primary.sub),
    ]);
    if (!signedIn) return c.json({ code: "AUTH_REQUIRED" }, 401);
    if (!confirmed) return reauth();
    const accepted = await acceptDeletion(
      primary.sub,
      primary.username,
      receiptHash,
    );
    if (accepted === "receipt_conflict") return invalid();
    return accepted
      ? respond(accepted)
      : c.json({ code: "ACCOUNT_NOT_FOUND" }, 404);
  } catch (error) {
    if (error instanceof HTTPException && error.status === 429)
      return c.json({ code: "RATE_LIMITED" }, 429);
    return c.json({ code: "DELETE_UNAVAILABLE" }, 503);
  }
});

// Legacy lookup used to expose the entire users row by arbitrary UUID.
// Never provision an account as a side effect of looking up a deleted user.
usersRouter.get("/:id", async (c) => {
  const token = bearer(c.req.header("Authorization"));
  try {
    const claims = token && (await verifiedAccess(token));
    if (!claims) return c.json({ code: "AUTH_REQUIRED" }, 401);
    const user = await findUserBySub(claims.sub);
    if (!user || user.id !== c.req.param("id"))
      return c.json({ code: "ACCOUNT_NOT_FOUND" }, 404);
    return c.json(user);
  } catch {
    return c.json({ code: "SERVICE_UNAVAILABLE" }, 503);
  }
});
export default usersRouter;
