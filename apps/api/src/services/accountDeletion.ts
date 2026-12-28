import { createHash } from "node:crypto";
import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import type { Transaction } from "../db/lockReader.js";
import { accountDeletions, users, userBooks } from "../db/schema.js";

export const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");

// Serialize the two paths that can change the existence of a user, even if
// there is no row to lock. No directory request runs inside this transaction.
export async function lockSubject(tx: Transaction, sub: string) {
  await tx.execute(
    sql`select pg_advisory_xact_lock(hashtextextended(${sub},0))`,
  );
}

export async function deletionFor(
  conn: Pick<typeof db, "select">,
  sub: string,
) {
  const [job] = await conn
    .select({
      state: accountDeletions.state,
      receiptHash: accountDeletions.receiptHash,
    })
    .from(accountDeletions)
    .where(eq(accountDeletions.subjectKey, digest(sub)));
  return job;
}

export function acceptDeletion(
  sub: string,
  username: string,
  receiptHash: string,
) {
  return db.transaction(async (tx) => {
    await lockSubject(tx, sub);
    const previous = await deletionFor(tx, sub);
    if (previous) return previous;
    const [reader] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.cognitoSub, sub))
      .for("update");
    if (!reader) return null;
    // Fail closed if legacy data violates ownership across a cascading FK.
    const foreign = await tx.execute(sql`
      select 1 from books where owner_user_id = ${reader.id} and source <> 'manual'
      union all
      select 1 from user_books b
      join reading_list_items i on b.id = i.user_book_id
      join reading_lists l on i.list_id = l.id
      where b.user_id = ${reader.id} and l.user_id <> b.user_id
      union all
      select 1 from user_books b
      join book_collection_items i on b.id = i.user_book_id
      join book_collections c on i.collection_id = c.id
      where b.user_id = ${reader.id} and c.user_id <> b.user_id
      union all
      select 1 from user_books b join reading_stamps s on b.id = s.user_book_id
      where b.user_id = ${reader.id} and s.user_id <> b.user_id
      limit 1
    `);
    if (foreign.rows.length) throw new Error("Inconsistent ownership");
    const [job] = await tx
      .insert(accountDeletions)
      .values({
        subjectKey: digest(sub),
        directoryUsername: username,
        receiptHash,
      })
      .onConflictDoNothing({ target: accountDeletions.receiptHash })
      .returning({
        state: accountDeletions.state,
        receiptHash: accountDeletions.receiptHash,
      });
    if (!job) return "receipt_conflict" as const;
    // user_books.user_id is NO ACTION. Its dependents cascade or SET NULL.
    // Deleting the owner then removes private titles, lists, recommendations and stamps.
    await tx.delete(userBooks).where(eq(userBooks.userId, reader.id));
    await tx.delete(users).where(eq(users.id, reader.id));
    return job;
  });
}

export async function receiptState(receipt: string) {
  const [row] = await db
    .select({ state: accountDeletions.state })
    .from(accountDeletions)
    .where(
      and(
        eq(accountDeletions.receiptHash, digest(receipt)),
        or(
          isNull(accountDeletions.completedAt),
          gt(accountDeletions.completedAt, sql`now()-interval '7 days'`),
        ),
      ),
    );
  return row?.state;
}
