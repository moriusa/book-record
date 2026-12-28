import { HTTPException } from "hono/http-exception";
import { eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { users } from "./schema.js";

export type BookDatabase = PgDatabase<PgQueryResultHKT>;
export type Transaction = Parameters<
  Parameters<BookDatabase["transaction"]>[0]
>[0];

// Lock a stable row even when this reader has no manual books or collection yet.
export async function lockReader(tx: Transaction, userId: string) {
  const [reader] = await tx
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId))
    .for("no key update");
  if (!reader) throw new HTTPException(401);
}
