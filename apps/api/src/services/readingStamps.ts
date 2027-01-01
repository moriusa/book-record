import { and, eq, sql, inArray } from "drizzle-orm";
import type { Transaction } from "../db/lockReader.js";
import { lockReader } from "../db/lockReader.js";
import { readingLists, readingStamps, userBooks, users } from "../db/schema.js";
import { apiMemory, validReference, writesV2 } from "./stampMemory.js";

export function stampTime(live: boolean, v2: boolean) {
  if (!live) return { earnedOn: null, earnedAt: null };
  return v2
    ? {} // PostgreSQL supplies statement_timestamp() for new awards only.
    : { earnedOn: sql`(statement_timestamp() at time zone 'Asia/Tokyo')::date`, earnedAt: null };
}

type FinishedBook = {
  id: string;
  month: number | null;
  rating: number | null;
  hasNote: boolean;
};

function progress() {
  return {
    finished: 0,
    notes: 0,
    rated: 0,
    fives: 0,
    complete: 0,
    seasons: Array<number>(4).fill(0),
    months: Array<number>(12).fill(0),
  };
}
type Progress = ReturnType<typeof progress>;

function count(p: Progress, b: FinishedBook) {
  p.finished++;
  const rated =
    b.rating !== null &&
    Number.isInteger(b.rating) &&
    b.rating >= 1 &&
    b.rating <= 5;
  if (b.hasNote) p.notes++;
  if (rated) p.rated++;
  if (b.rating === 5) p.fives++;
  if (b.month !== null && b.month >= 1 && b.month <= 12) {
    p.months[b.month - 1]++;
    // March is the first month of spring. December through February share a bucket.
    p.seasons[Math.floor(((b.month + 9) % 12) / 3)]++;
    if (rated && b.hasNote) p.complete++;
  }
}

function levels(p: Progress) {
  const rules: [string, number, number, number, number][] = [
    ["finished.1", p.finished, 1, 3, 5],
    ["finished.10", p.finished, 10, 15, 20],
    ["finished.30", p.finished, 30, 35, 40],
    ["finished.50", p.finished, 50, 65, 80],
    ["finished.100", p.finished, 100, 125, 150],
    ["finished.200", p.finished, 200, 300, 500],
    ["note.1", p.notes, 1, 2, 3],
    ["note.5", p.notes, 5, 10, 15],
    ["note.20", p.notes, 20, 50, 100],
    ["rating.1", p.rated, 1, 30, 100],
    ["rating.five", p.fives, 1, 10, 30],
    ["record.complete", p.complete, 1, 15, 50],
    ["season.spring", p.seasons[0], 1, 10, 30],
    ["season.summer", p.seasons[1], 1, 10, 30],
    ["season.autumn", p.seasons[2], 1, 10, 30],
    ["season.winter", p.seasons[3], 1, 10, 30],
    ["season.all", Math.min(...p.seasons), 1, 5, 15],
    ["month.all", Math.min(...p.months), 1, 3, 5],
  ];
  return rules.flatMap(([base, value, ...thresholds]) =>
    thresholds.flatMap((threshold, i) =>
      value >= threshold
        ? [
            {
              code: i === 0 ? base : base + ".star" + (i + 1),
              finishedCount: base.startsWith("finished.")
                ? threshold
                : p.finished,
            },
          ]
        : [],
    ),
  );
}

// Null means a historical import. For batches, attribute each level to the
// first new book crossing it in request order, regardless of SQL lock order.
export function earnedStamps(
  books: FinishedBook[],
  changedIds: readonly string[] | null,
) {
  const p = progress();
  const changed = new Map<string, FinishedBook>();
  const pending = new Set(changedIds);
  for (const book of books) {
    if (pending.has(book.id)) changed.set(book.id, book);
    else count(p, book);
  }
  if (changedIds === null)
    return levels(p).map((level) => ({ ...level, userBookId: null }));
  const seen = new Set(levels(p).map((level) => level.code));
  const earned: { code: string; finishedCount: number; userBookId: string }[] =
    [];
  for (const id of pending) {
    const book = changed.get(id);
    if (!book) continue;
    count(p, book);
    for (const level of levels(p)) {
      if (seen.has(level.code)) continue;
      seen.add(level.code);
      earned.push({ ...level, userBookId: id });
    }
  }
  return earned;
}

// Every caller holds lockReader from before the shelf write until commit.
// Only database rows from this reader can supply an origin or award criteria.
export async function awardStamps(
  tx: Transaction,
  userId: string,
  changedIds: readonly string[] | null,
) {
  const rows = await tx
    .select({
      id: userBooks.id,
      rating: userBooks.rating,
      month: sql<
        number | null
      >`extract(month from ${userBooks.completedAt})::int`,
      hasNote: sql<boolean>`coalesce(${userBooks.review} ~ '[^[:space:]　]',false)`,
    })
    .from(userBooks)
    .where(
      and(eq(userBooks.userId, userId), eq(userBooks.status, "COMPLETED")),
    );
  const earned = earnedStamps(rows, changedIds);
  if (!earned.length) return 0;
  const v2 = writesV2();
  const inserted = await tx
    .insert(readingStamps)
    .values(
      earned.map((s) => ({
        ...s,
        userId,
        ...stampTime(s.userBookId !== null, v2),
      })),
    )
    .onConflictDoNothing({ target: [readingStamps.userId, readingStamps.code] })
    .returning({ code: readingStamps.code });
  return inserted.length;
}

export async function stampsFor(tx: Transaction, userId: string) {
  const stored = await tx
    .select({
      memory: readingStamps.memory,
      code: readingStamps.code,
      earnedOn: sql<string | null>`to_char(coalesce(
        (${readingStamps.earnedAt} at time zone 'Asia/Tokyo')::date,
        ${readingStamps.earnedOn}), 'YYYY-MM-DD')`,
      userBookId: userBooks.id,
      finishedCount: readingStamps.finishedCount,
    })
    .from(readingStamps)
    .leftJoin(
      userBooks,
      and(
        eq(userBooks.id, readingStamps.userBookId),
        eq(userBooks.userId, readingStamps.userId),
      ),
    )
    .where(eq(readingStamps.userId, userId))
    .orderBy(readingStamps.finishedCount, readingStamps.code);
  const rows = stored.map(({ memory, ...s }) => {
    const legacy = apiMemory(memory);
    const pair = (memory && typeof memory === "object" && "version" in memory &&
      memory.version === 2 && Array.isArray(memory.listIds) && memory.listIds.length === 2) ||
      /^(?:study\.v\d+\.)?crossing(\.|$)/.test(s.code);
    const references = pair ? legacy?.fact?.split("/") ?? [] : [];
    return { ...s, memory: legacy, pair, references };
  });
  const ids = rows.flatMap((s) => s.memory?.ids ?? []).filter(validReference);
  const listIds = rows.flatMap((s) =>
    s.memory?.listId ? [s.memory.listId, ...s.references] : s.references,
  ).filter(validReference);
  const owned = new Set(
    ids.length
      ? (
          await tx
            .select({ id: userBooks.id })
            .from(userBooks)
            .where(
              and(eq(userBooks.userId, userId), inArray(userBooks.id, ids)),
            )
        ).map((r) => r.id)
      : [],
  );
  const lists = new Set(
    listIds.length
      ? (
          await tx
            .select({ id: readingLists.id })
            .from(readingLists)
            .where(
              and(
                eq(readingLists.userId, userId),
                inArray(readingLists.id, listIds),
              ),
            )
        ).map((r) => r.id)
      : [],
  );
  return rows.map(({ memory, pair, references, ...s }) =>
    !memory
      ? s
      : {
          ...s,
          memory: {
            ids: memory.ids.filter((id) => owned.has(id)),
            fact: !pair || (references.length === 2 && references.every((id) => lists.has(id)))
              ? memory.fact : undefined,
            listId:
              memory.listId && lists.has(memory.listId)
                ? memory.listId
                : undefined,
          },
        },
  );
}

// Run after 0023 and before enabling the new responses. Never infer dates from completedAt.
export async function backfillStamps(tx: Transaction) {
  const readers = await tx
    .select({ id: users.id })
    .from(users)
    .orderBy(users.id);
  let inserted = 0;
  for (const reader of readers) {
    await lockReader(tx, reader.id);
    inserted += await awardStamps(tx, reader.id, null);
  }
  return inserted;
}
