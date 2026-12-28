import { purgeAppleRevocations } from "./appleNotifications.js";
import { and, eq, lt, lte, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { accountDeletions as jobs } from "../db/schema.js";
import { digest } from "./accountDeletion.js";

type Directory = {
  subject: (username: string) => Promise<string>;
  signOut: (username: string) => Promise<void>;
  remove: (username: string) => Promise<void>;
};

// The Node 22 Lambda runtime ships AWS SDK v3. Load only in the dedicated
// handler. The API and feed roles have no directory administration rights.
async function directoryClient(): Promise<Directory> {
  const name = "@aws-sdk/client-cognito-identity-provider";
  const sdk = await import(name);
  const pool = process.env.COGNITO_USER_POOL_ID;
  if (!pool) throw new Error("Directory unavailable");
  // Never let the SDK retry a delete by username without a fresh sub check.
  const client = new sdk.CognitoIdentityProviderClient({ maxAttempts: 1 });
  const run = (command: string, username: string) =>
    client.send(new sdk[command]({ UserPoolId: pool, Username: username }), {
      abortSignal: AbortSignal.timeout(3000),
    });
  return {
    async subject(username) {
      const user = await run("AdminGetUserCommand", username);
      const sub = user.UserAttributes?.find(
        (a: { Name: string }) => a.Name === "sub",
      )?.Value;
      if (!sub || user.Username !== username)
        throw new Error("Incomplete directory response");
      return sub;
    },
    async signOut(username) {
      await run("AdminUserGlobalSignOutCommand", username);
    },
    async remove(username) {
      await run("AdminDeleteUserCommand", username);
    },
  };
}

const limit = 8;
// Each invocation is capped at 90s. Claim one item at a time for two minutes,
// including the case where the Lambda is killed before it can record failure.
async function claim() {
  return db.transaction(async (tx) => {
    const [job] = await tx
      .select()
      .from(jobs)
      .where(
        and(eq(jobs.state, "pending"), lte(jobs.nextAttemptAt, sql`now()`)),
      )
      .orderBy(jobs.nextAttemptAt)
      .limit(1)
      .for("update", { skipLocked: true });
    if (!job) return;
    const [claimed] = await tx
      .update(jobs)
      .set(
        job.attempts >= limit
          ? { state: "blocked" }
          : {
              attempts: job.attempts + 1,
              nextAttemptAt: sql`now()+interval '2 minutes'`,
            },
      )
      .where(eq(jobs.subjectKey, job.subjectKey))
      .returning();
    return claimed;
  });
}

async function erase(directory: Directory, username: string, key: string) {
  try {
    // A new registration can reuse the federated username, but never its sub.
    if (digest(await directory.subject(username)) !== key) return;
    await directory.signOut(username);
    if (digest(await directory.subject(username)) !== key) return;
    await directory.remove(username);
  } catch (error) {
    if (!(error instanceof Error && error.name === "UserNotFoundException"))
      throw error;
  }
}

export async function drainDeletions(
  directory: Directory,
  remaining = () => 90000,
) {
  await purgeAppleRevocations();
  await db
    .delete(jobs)
    .where(
      and(
        eq(jobs.state, "done"),
        lt(jobs.completedAt, sql`now()-interval '7 days'`),
      ),
    );
  for (let i = 0; i < 10 && remaining() > 16000; i++) {
    const job = await claim();
    if (!job) break;
    if (job.state === "blocked") continue;
    const lease = and(
      eq(jobs.subjectKey, job.subjectKey),
      eq(jobs.state, "pending"),
      eq(jobs.attempts, job.attempts),
    );
    try {
      await erase(directory, job.directoryUsername!, job.subjectKey);
    } catch {
      await db
        .update(jobs)
        .set({
          state: job.attempts >= limit ? "blocked" : "pending",
          nextAttemptAt: sql`now()+${Math.min(60, 2 ** (job.attempts - 1) * 5)} * interval '1 minute'`,
        })
        .where(lease);
      console.warn(
        JSON.stringify({ event: "directory_retry", attempt: job.attempts }),
      );
      continue;
    }
    // If this write fails the lease expires. NotFound on retry is success.
    await db
      .update(jobs)
      .set({ state: "done", directoryUsername: null, completedAt: sql`now()` })
      .where(lease);
  }
  const [blocked] = await db
    .select({ state: jobs.state })
    .from(jobs)
    .where(eq(jobs.state, "blocked"))
    .limit(1);
  return { blocked: !!blocked };
}

export async function retryDeletions(
  _: unknown,
  ctx: { getRemainingTimeInMillis: () => number },
) {
  try {
    const result = await drainDeletions(await directoryClient(), () =>
      ctx.getRemainingTimeInMillis(),
    );
    if (!result.blocked) return;
  } catch {
    // Neither database errors nor AWS errors are safe to log verbatim.
    throw new Error("Deletion worker unavailable");
  }
  throw new Error("Account deletion needs operator review");
}
