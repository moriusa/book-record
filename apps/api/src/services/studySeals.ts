import { and, eq, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { lockReader, type Transaction } from "../db/lockReader.js";
import {
  bookCollections,
  bookCollectionItems,
  readingLists,
  readingStamps,
  type ListCompletion,
  type SealMemory,
  type SealMemoryV2,
} from "../db/schema.js";
import { stampsFor, stampTime } from "./readingStamps.js";
import { apiMemory, writesV2 } from "./stampMemory.js";
import { studyBooks, type StudyBook as Book } from "./readingInsights.js";
import { hasAccess, type Membership } from "./membership.js";

export const levels = {
  waiting: [1, 5, 12],
  window: [2, 4, 6],
  authors: [36, 72, 108],
  publishers: [18, 36, 54],
  eras: [2, 4, 6],
  triangle: [1, 4, 12],
  reunion: [1, 3, 8],
  letters: [1, 3, 6],
  rewind: [1, 3, 8],
  series: [1, 3, 6],
  beacon: [1, 3, 6],
  neighbors: [1, 4, 10],
  echo: [1, 3, 7],
  calendar: [7, 21, 31],
  seasons: [1, 2, 3],
  card: [3, 5, 10],
  journey: [1, 3, 6],
  chorus: [1, 6, 12],
};
type Kind = keyof typeof levels;
const days = (from: string, to: string) =>
  (Date.parse(to) - Date.parse(from)) / 86400000;
function saleMonth(s: string | null) {
  const m = s
    ?.normalize("NFKC")
    .trim()
    .match(/^(\d{4})[年./-](\d{1,2})(?!\d)/);
  return m && Number(m[2]) >= 1 && Number(m[2]) <= 12
    ? m[1] + "-" + m[2].padStart(2, "0")
    : null;
}
function group<T>(map: Map<string, T[]>, key: string, row: T) {
  const list = map.get(key) ?? [];
  list.push(row);
  map.set(key, list);
  return list;
}

// At most two matched pairs are needed before adding the next book.
// Augmenting paths find a valid trio even when a greedy first pairing fails.
class Triangle {
  byAuthor = new Map<string, Book[]>();
  matched = new Map<string, Book>();
  add(book: Book) {
    if (this.matched.size === 3) return;
    group(this.byAuthor, book.author, book);
    const assigned = new Set([...this.matched.values()].map((b) => b.author));
    const seen = new Set<string>();
    const visit = (author: string): boolean => {
      for (const b of this.byAuthor.get(author) ?? []) {
        if (seen.has(b.publisher)) continue;
        seen.add(b.publisher);
        const other = this.matched.get(b.publisher);
        if (!other || visit(other.author)) {
          this.matched.set(b.publisher, b);
          return true;
        }
      }
      return false;
    };
    for (const a of this.byAuthor.keys())
      if (!assigned.has(a) && visit(a)) break;
    if (this.matched.size >= 3)
      return [...this.matched.values()].map((b) => b.id);
  }
}

type Journey = { id: string; completion: ListCompletion };
export function milestones(
  rows: Book[],
  cards: Set<string>,
  journeys: Journey[],
) {
  const done = rows.filter((b) => b.status === "COMPLETED");
  const seen = new Map<Kind, Set<string>>();
  const awards: {
    code: string;
    userBookId: string | null;
    finishedCount: number;
    memory: SealMemory;
    structured: SealMemoryV2;
  }[] = [];
  function mark(
    kind: Kind,
    key: string,
    ids: string[],
    details: Omit<SealMemoryV2, "version" | "userBookIds"> = {},
    legacyFact?: string,
  ) {
    const set = seen.get(kind) ?? new Set<string>();
    if (set.has(key)) return;
    seen.set(kind, set);
    set.add(key);
    const tier = levels[kind].indexOf(set.size);
    if (tier < 0) return;
    const structured: SealMemoryV2 = { version: 2, userBookIds: ids, ...details };
    awards.push({
      code: "study.v2." + kind + (tier ? ".star" + (tier + 1) : ""),
      userBookId: ids[0] ?? null,
      finishedCount: done.length,
      // Three old writers used abbreviated dates or a year-only fact.
      memory: legacyFact === undefined ? apiMemory(structured)! : { ids, fact: legacyFact },
      structured,
    });
  }
  const letters = new Map<string, string[]>(),
    series = new Map<string, string[]>();
  const beacon = new Map<string, Map<string, string>>();
  const first = new Map<string, Book>(),
    registered = new Map<string, Book>(),
    anniversary = new Map<string, Book>();
  const triangle = new Map<string, Triangle>(),
    seasons = new Map<string, Map<number, string>>();
  const newest = new Map<string, { month: string; book: Book }>();
  const priorDays = new Map<string, { month: string; book: Book }>();
  const chorus = new Map<string, { discovery?: string; returning?: string }>();
  for (const b of done) {
    const { author: a, publisher: p, series: s, id, day } = b;
    const publication = saleMonth(b.sale);
    if (publication) {
      const decade = publication.slice(0, 3) + "0";
      mark("eras", decade, [id], { decade });
    }
    for (const m of b.title.matchAll(
      /(?<![0-9０-９])月(?!曜)|[星雨雪花森海猫]|ねこ|ネコ/gu,
    )) {
      const word = m[0].length > 1 ? "猫" : m[0];
      mark("window", word, [id], { keyword: word });
    }
    if (a) mark("authors", a, [id]);
    if (p) mark("publishers", p, [id]);
    if (a && b.noted) {
      const ids = group(letters, a, id);
      if (ids.length === 3) mark("letters", a, [...ids].reverse());
    }
    if (s) {
      const ids = group(series, s, id);
      if (ids.length === 3) mark("series", s, [...ids].reverse());
    }
    if (a && p) {
      const authors = beacon.get(p) ?? new Map<string, string>();
      if (!authors.has(a)) authors.set(a, id);
      beacon.set(p, authors);
      if (authors.size === 5)
        mark("beacon", p, [...authors.values()].reverse());
    }
    if (b.noted && cards.has(id)) mark("card", id, [id]);
    if (!day) continue;
    const ym = day.slice(0, 7),
      year = day.slice(0, 4),
      md = day.slice(5);
    const wait = days(b.added, day);
    if (wait >= 90) mark("waiting", id, [id], { intervalDays: wait });
    mark("calendar", day.slice(8), [id], { completedOn: day }, day.slice(8));
    const neighbor = registered.get(b.added);
    if (!neighbor) registered.set(b.added, b);
    else if (neighbor.day!.slice(0, 7) !== ym)
      mark("neighbors", b.added, [id, neighbor.id], { registeredOn: b.added });
    const echo = anniversary.get(md);
    if (!echo) anniversary.set(md, b);
    else if (echo.day!.slice(0, 4) !== year)
      mark("echo", md, [id, echo.id], { completionDates: [day, echo.day!] }, md);
    if (b.favorite) {
      const season = Math.floor(Number(day.slice(5, 7)) / 3) % 4;
      const map = seasons.get(year) ?? new Map<number, string>();
      if (!map.has(season)) map.set(season, id);
      seasons.set(year, map);
      if (map.size === 4)
        mark("seasons", year, [...map.values()].reverse(), {}, year);
    }
    if (!a) continue;
    if (p) {
      const tracker = triangle.get(ym) ?? new Triangle();
      triangle.set(ym, tracker);
      const ids = tracker.add(b);
      if (ids) mark("triangle", ym, [id, ...ids.filter((i) => i !== id)], { completedMonth: ym });
    }
    const initial = first.get(a);
    const month = chorus.get(ym) ?? {};
    if (!initial) {
      first.set(a, b);
      month.discovery ??= id;
    } else {
      const elapsed = days(initial.day!, day);
      if (elapsed >= 180) mark("reunion", a, [id, initial.id], { intervalDays: elapsed });
      if (initial.day!.slice(0, 4) < year) month.returning ??= id;
    }
    chorus.set(ym, month);
    if (month.discovery && month.returning)
      mark(
        "chorus",
        ym,
        [id, month.discovery === id ? month.returning : month.discovery],
        { completedMonth: ym },
      );
    if (publication) {
      // Same-day books cannot witness each other's reading order.
      const latest = newest.get(a);
      if (latest && latest.book.day! < day) priorDays.set(a, latest);
      const earlier = priorDays.get(a);
      if (earlier && earlier.month > publication)
        mark("rewind", a, [id, earlier.book.id]);
      if (!latest || latest.month < publication)
        newest.set(a, { month: publication, book: b });
    }
  }
  for (const { id, completion } of journeys)
    mark("journey", id, completion.ids, { completedOn: completion.day, listIds: [id] });
  return awards;
}

// Called only on a successful non-completed -> completed transition under lockReader.
export async function completeLists(
  tx: Transaction,
  owner: string,
  bookId: string,
) {
  await tx.execute(sql`
 update reading_lists l set seal_completion=jsonb_build_object(
 'day',to_char(statement_timestamp() at time zone 'Asia/Tokyo','YYYY-MM-DD'),
 'ids',array(select i.user_book_id from reading_list_items i where i.list_id=l.id
 order by (i.user_book_id=${bookId}::uuid) desc, i.position limit 5))
 where l.user_id=${owner} and l.seal_completion is null
 and l.id in (select list_id from reading_list_items where user_book_id=${bookId})
 and (select count(*)>=3 and bool_and(b.user_id=l.user_id and b.status='COMPLETED')
 from reading_list_items i join user_books b on b.id=i.user_book_id where i.list_id=l.id)`);
}

export async function grantSeals(m: Membership) {
  const userId = m.account;
  return db.transaction(async (tx) => {
    await lockReader(tx, userId);
    const rows = await studyBooks(tx, userId);
    const cards = await tx
      .select({ id: bookCollectionItems.userBookId })
      .from(bookCollectionItems)
      .innerJoin(
        bookCollections,
        eq(bookCollections.id, bookCollectionItems.collectionId),
      )
      .where(eq(bookCollections.userId, userId));
    const lists = await tx
      .select({ id: readingLists.id, completion: readingLists.sealCompletion })
      .from(readingLists)
      .where(
        and(
          eq(readingLists.userId, userId),
          sql`${readingLists.sealCompletion} is not null`,
        ),
      )
      .orderBy(sql`${readingLists.sealCompletion}->>'day'`, readingLists.id);
    const owned = new Set(rows.map((b) => b.id));
    const journeys = lists.flatMap((l) =>
      l.completion
        ? [
            {
              id: l.id,
              completion: {
                day: l.completion.day,
                ids: l.completion.ids.filter((id) => owned.has(id)),
              },
            },
          ]
        : [],
    );
    const awards = milestones(rows, new Set(cards.map((c) => c.id)), journeys);
    const v2 = writesV2();
    if (!hasAccess(m)) return null;
    if (awards.length)
      await tx
        .insert(readingStamps)
        .values(
          awards.map(({ structured, memory, ...a }) => ({
            ...a,
            memory: v2 ? structured : memory,
            userId,
            ...stampTime(true, v2),
          })),
        )
        .onConflictDoNothing();
    return (await stampsFor(tx, userId)).filter((s) =>
      s.code.startsWith("study.v2."),
    );
  });
}
