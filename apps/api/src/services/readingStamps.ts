import { and, eq, sql, inArray } from "drizzle-orm";
import type { Transaction } from "../db/lockReader.js";
import { lockReader } from "../db/lockReader.js";
import {
  books,
  readingLists,
  readingListItems,
  readingStamps,
  userBooks,
  users,
  type SealMemoryV2,
} from "../db/schema.js";
import { apiMemory } from "./stampMemory.js";
import { albumCodes, normalRules, normalCode, sealKinds, type Normal } from "./albumRules.js";
import { label } from "./readingInsights.js";

type FinishedBook = {
  id: string;
  month: number | null;
  weekday: number | null;
  title: string;
  author: string | null;
  rating: number | null;
  hasNote: boolean;
  lists: string[];
};

function progress() {
  return {
    finished: 0,
    notes: 0,
    rated: 0,
    complete: 0,
    short: 0,
    selection: 0,
    seasons: Array<number>(4).fill(0),
    months: new Set<number>(),
    weekdays: new Set<number>(),
    authors: new Set<string>(),
    colors: new Set<string>(),
    lists: new Map<string, number>(),
  };
}
type Progress = ReturnType<typeof progress>;
const characters = new Intl.Segmenter("ja", { granularity: "grapheme" });

function count(p: Progress, b: FinishedBook) {
  p.finished++;
  const rated = b.rating !== null && Number.isInteger(b.rating) && b.rating >= 1 && b.rating <= 5;
  if (b.hasNote) p.notes++;
  if (rated) p.rated++;
  if (b.month != null && b.month >= 1 && b.month <= 12) {
    p.months.add(b.month);
    p.seasons[Math.floor(((b.month + 9) % 12) / 3)]++;
    if (rated && b.hasNote) p.complete++;
    if (b.weekday != null) p.weekdays.add(b.weekday);
  }
  const author = label(b.author);
  if (author) p.authors.add(author);
  const title = b.title.trim();
  if (title && [...characters.segment(title)].length <= 2) p.short++;
  for (const color of title.match(/[赤青黄緑白黒金銀]/gu) ?? []) p.colors.add(color);
  for (const list of b.lists) {
    const n = (p.lists.get(list) ?? 0) + 1;
    p.lists.set(list, n);
    p.selection = Math.max(p.selection, n);
  }
}

function levels(p: Progress, finishedCount = p.finished) {
  const values: Record<Normal, number> = {
    "finished.1": p.finished,
    "finished.10": p.finished,
    "finished.40": p.finished,
    "finished.100": p.finished,
    "note.1": p.notes,
    "rating.1": p.rated,
    "record.complete": p.complete,
    "discovery.authors": p.authors.size,
    "discovery.week": p.weekdays.size,
    "discovery.title": p.short,
    "discovery.colors": p.colors.size,
    "discovery.selection": p.selection,
    "season.spring": p.seasons[0],
    "season.summer": p.seasons[1],
    "season.autumn": p.seasons[2],
    "season.winter": p.seasons[3],
    "season.all": Math.min(...p.seasons),
    "month.all": p.months.size,
  };
  const reached = (Object.keys(values) as Normal[]).flatMap((kind) =>
    normalRules[kind].flatMap((threshold, tier) =>
      values[kind] < threshold
        ? []
        : [
            {
              code: normalCode(kind, tier),
              finishedCount: kind.startsWith("finished.") ? threshold : finishedCount,
            },
          ],
    ),
  );
  for (const n of [300, 500])
    if (p.finished >= n) reached.push({ code: "shelf." + n, finishedCount: n });
  return reached;
}

// Null means a historical import. For batches, attribute each level to the
// first new book crossing it in request order, regardless of SQL lock order.
export function earnedStamps(books: FinishedBook[], changedIds: readonly string[] | null) {
  const p = progress();
  const changed = new Map<string, FinishedBook>();
  const pending = new Set(changedIds);
  for (const book of books) {
    if (pending.has(book.id)) changed.set(book.id, book);
    else count(p, book);
  }
  // An existing shelf can already qualify for a newly introduced tier.
  // Attribute only actual crossings to a book, never infer an earlier origin.
  const earned: Award[] = levels(p, books.length).map((level) => ({ ...level, userBookId: null }));
  const seen = new Set(earned.map((level) => level.code));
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

type Award = {
  code: string;
  finishedCount: number;
  userBookId: string | null;
  memory?: SealMemoryV2;
};

// Omit the retired date column entirely. Only the offline Web import lacks a known instant.
export async function insertAwards(
  tx: Transaction,
  userId: string,
  awards: Award[],
  historical = false,
) {
  if (!awards.length) return 0;
  const rows = awards.map(
    (a) => sql`(${userId}, ${a.code}, ${a.finishedCount}, ${a.userBookId},
      ${a.memory ? JSON.stringify(a.memory) : null}::jsonb, ${historical ? sql`null` : sql`default`})`,
  );
  const inserted = await tx.execute(sql`insert into reading_stamps
      (user_id,code,finished_count,user_book_id,memory,earned_at)
      values ${sql.join(rows, sql`, `)}
      on conflict (user_id,code) do nothing returning code`);
  return (inserted as { rows: unknown[] }).rows.length;
}

// List membership is many-to-many. Never multiply the number of completed books.
export async function listLinks(tx: Transaction, userId: string) {
  return tx
    .select({ bookId: readingListItems.userBookId, listId: readingLists.id })
    .from(readingLists)
    .innerJoin(readingListItems, eq(readingLists.id, readingListItems.listId))
    .where(eq(readingLists.userId, userId))
    .orderBy(readingLists.id, readingListItems.position);
}

export function listsByBook(links: { bookId: string; listId: string }[]) {
  const lists = new Map<string, string[]>();
  for (const { bookId, listId } of links) {
    const ids = lists.get(bookId) ?? [];
    ids.push(listId);
    lists.set(bookId, ids);
  }
  return lists;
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
      title: books.title,
      author: books.author,
      weekday: sql<number | null>`extract(dow from ${userBooks.completedAt})::int`,
      rating: userBooks.rating,
      month: sql<number | null>`extract(month from ${userBooks.completedAt})::int`,
      hasNote: sql<boolean>`coalesce(${userBooks.review} ~ '[^[:space:]　]',false)`,
    })
    .from(userBooks)
    .innerJoin(books, eq(userBooks.bookId, books.id))
    .where(and(eq(userBooks.userId, userId), eq(userBooks.status, "COMPLETED")));
  const lists = listsByBook(await listLinks(tx, userId));
  const earned = earnedStamps(
    rows.map((b) => ({ ...b, lists: lists.get(b.id) ?? [] })),
    changedIds,
  );
  return insertAwards(tx, userId, earned, changedIds === null);
}

// Completed books can also enter a list through a replacement, without a reading edit.
export async function awardSelection(tx: Transaction, userId: string, listId: string) {
  const [row] = await tx
    .select({
      finished: sql<number>`count(*)::int`,
      selected: sql<number>`count(${readingListItems.userBookId})::int`,
    })
    .from(userBooks)
    .leftJoin(
      readingListItems,
      and(eq(readingListItems.userBookId, userBooks.id), eq(readingListItems.listId, listId)),
    )
    .where(and(eq(userBooks.userId, userId), eq(userBooks.status, "COMPLETED")));
  const kind = "discovery.selection";
  await insertAwards(
    tx,
    userId,
    normalRules[kind].flatMap((n, tier) =>
      row.selected < n
        ? []
        : [{ code: normalCode(kind, tier), finishedCount: row.finished, userBookId: null }],
    ),
  );
}

export async function stampsFor(tx: Transaction, userId: string) {
  const stored = await tx
    .select({
      memory: readingStamps.memory,
      code: readingStamps.code,
      earnedOn: sql<
        string | null
      >`to_char(${readingStamps.earnedAt} at time zone 'Asia/Tokyo', 'YYYY-MM-DD')`,
      userBookId: userBooks.id,
      finishedCount: readingStamps.finishedCount,
    })
    .from(readingStamps)
    .leftJoin(
      userBooks,
      and(eq(userBooks.id, readingStamps.userBookId), eq(userBooks.userId, readingStamps.userId)),
    )
    .where(and(eq(readingStamps.userId, userId), inArray(readingStamps.code, albumCodes)))
    .orderBy(readingStamps.finishedCount, readingStamps.code);
  const rows = stored.map(({ memory, ...s }) => {
    const kind = sealKinds.get(s.code);
    const display = apiMemory(kind, memory);
    const references = kind === "crossing" ? (display?.fact?.split("/") ?? []) : [];
    return { ...s, memory: display, references };
  });
  const ids = [...new Set(rows.flatMap((s) => s.memory?.ids ?? []))];
  const listIds = rows.flatMap((s) =>
    s.memory?.listId ? [s.memory.listId, ...s.references] : s.references,
  );
  const owned = new Set(
    ids.length
      ? (
          await tx
            .select({ id: userBooks.id })
            .from(userBooks)
            .where(and(eq(userBooks.userId, userId), inArray(userBooks.id, ids)))
        ).map((r) => r.id)
      : [],
  );
  const lists = new Set(
    listIds.length
      ? (
          await tx
            .select({ id: readingLists.id })
            .from(readingLists)
            .where(and(eq(readingLists.userId, userId), inArray(readingLists.id, listIds)))
        ).map((r) => r.id)
      : [],
  );
  return rows.map(({ memory, references, ...s }) =>
    !memory
      ? s
      : {
          ...s,
          memory: {
            ids: memory.ids.filter((id) => owned.has(id)),
            fact:
              !references.length ||
              (references.every((id) => lists.has(id)) && memory.ids.every((id) => owned.has(id)))
                ? memory.fact
                : undefined,
            listId: memory.listId && lists.has(memory.listId) ? memory.listId : undefined,
          },
        },
  );
}

// Offline import only. No migration or request invokes this operation.
export async function backfillStamps(tx: Transaction) {
  const readers = await tx.select({ id: users.id }).from(users).orderBy(users.id);
  let inserted = 0;
  for (const reader of readers) {
    await lockReader(tx, reader.id);
    inserted += await awardStamps(tx, reader.id, null);
  }
  return inserted;
}
