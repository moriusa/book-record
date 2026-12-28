import { and, eq, inArray } from "drizzle-orm";
import {
  userBooks,
  bookCollectionItems,
  readingListItems,
} from "../db/schema.js";
import type { Transaction } from "../db/lockReader.js";

export const uuid = (value: unknown) =>
  typeof value === "string" &&
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value)
    ? value.toLowerCase()
    : null;
function ids(input: unknown, max: number) {
  if (!Array.isArray(input) || input.length > max) return null;
  const values = input.map(uuid);
  if (
    !values.every((id): id is string => id !== null) ||
    new Set(values).size !== values.length
  )
    return null;
  return values;
}
export function parseOrder(body: unknown, ten: boolean) {
  if (
    !body ||
    typeof body !== "object" ||
    !("expectedIds" in body) ||
    !("orderedIds" in body)
  )
    return null;
  const max = ten ? 10 : 32767;
  const before = ids(body.expectedIds, max),
    after = ids(body.orderedIds, max);
  if (
    !before ||
    !after ||
    before.length !== after.length ||
    (ten && !after.length)
  )
    return null;
  return { before, after };
}

export async function ownsBooks(
  tx: Transaction,
  userId: string,
  ids: string[],
) {
  if (!ids.length) return true;
  const rows = await tx
    .select({ id: userBooks.id })
    .from(userBooks)
    .where(and(eq(userBooks.userId, userId), inArray(userBooks.id, ids)))
    .orderBy(userBooks.id)
    .for("key share");
  return rows.length === ids.length;
}

// Caller holds the reader lock, including during item additions and removals.
export async function reorder(
  tx: Transaction,
  userId: string,
  kind: "list" | "ten",
  groupId: string,
  order: NonNullable<ReturnType<typeof parseOrder>>,
) {
  const { before, after } = order;
  const list = kind === "list";
  const table = list ? readingListItems : bookCollectionItems;
  const where = list
    ? eq(readingListItems.listId, groupId)
    : eq(bookCollectionItems.collectionId, groupId);
  const current = await tx
    .select({ id: table.userBookId })
    .from(table)
    .where(where)
    .orderBy(table.position);
  const same = (values: string[]) =>
    current.length === values.length &&
    current.every((row, i) => row.id === values[i]);
  if (same(after)) return "retry";
  if (!same(before)) return "conflict";
  if (!(await ownsBooks(tx, userId, after))) return "invalid";
  // Replace links only. Renumbering in place could violate unique(group,position).
  const links = after.map((userBookId, i) => ({ userBookId, position: i + 1 }));
  await tx.delete(table).where(where);
  if (list) {
    // Three parameters per row, below the PostgreSQL bind parameter ceiling.
    for (let i = 0; i < links.length; i += 1000)
      await tx
        .insert(readingListItems)
        .values(
          links.slice(i, i + 1000).map((row) => ({ ...row, listId: groupId })),
        );
  } else
    await tx
      .insert(bookCollectionItems)
      .values(links.map((row) => ({ ...row, collectionId: groupId })));
  return "saved";
}
