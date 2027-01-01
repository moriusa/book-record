import { and, eq, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { lockReader, type Transaction } from "../db/lockReader.js";
import {
  bookCollections,
  bookCollectionItems,
  readingLists,
  type ListCompletion,
  type SealMemoryV2,
} from "../db/schema.js";
import { stampsFor, insertAwards, listLinks, listsByBook } from "./readingStamps.js";
import { pairs, sealCode, sealRules, sealKinds, type Seal } from "./albumRules.js";
import { studyBooks, type StudyBook as Book } from "./readingInsights.js";
import { hasAccess, type Membership } from "./membership.js";

const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86400000;

type Journey = { id: string; completion: ListCompletion };
type Link = { bookId: string; listId: string };

// studyBooks orders by completion date (undated last), then shelf ID.
export function milestones(
  rows: Book[],
  cards: Set<string>,
  journeys: Journey[],
  links: Link[] = [],
) {
  const done = rows.filter((b) => b.status === "COMPLETED");
  const seen = new Map<Seal, Set<string>>();
  const awards: {
    code: string;
    userBookId: string | null;
    finishedCount: number;
    memory: SealMemoryV2;
  }[] = [];
  function mark(
    kind: Seal,
    key: string,
    ids: string[],
    details: Omit<SealMemoryV2, "version" | "userBookIds"> = {},
  ) {
    const set = seen.get(kind) ?? new Set<string>();
    if (set.has(key)) return;
    set.add(key);
    seen.set(kind, set);
    const tier = sealRules[kind].indexOf(set.size);
    if (tier < 0) return;
    awards.push({
      code: sealCode(kind, tier),
      userBookId: ids[0] ?? null,
      finishedCount: done.length,
      memory: { version: 2, userBookIds: [...ids], ...details },
    });
  }

  const lists = listsByBook(links);
  const titles = done.map(({ id, title }) => ({
    id,
    title: title.replace(/月曜|[0-9０-９]+月/g, "").replace(/ねこ|ネコ/g, "猫"),
  }));
  for (const [left, right] of pairs) {
    const a = titles.find((b) => b.title.includes(left));
    const b = titles.find((b) => b.title.includes(right));
    if (!a || !b) continue;
    // If one title has both words, find a distinct witness for either side.
    const rightBook =
      a.id !== b.id ? b : titles.find((t) => t.id !== a.id && t.title.includes(right));
    const leftBook = rightBook ? a : titles.find((t) => t.id !== b.id && t.title.includes(left));
    if (leftBook)
      mark("pair", left, [leftBook.id, (rightBook ?? b).id], { keywordPair: [left, right] });
  }

  const spines = new Map<string, Map<string, string>>();
  const crossings = new Map<string, Map<string, string>>();
  const triangle = new Map<string, Map<string, string>>();
  const letters = new Map<string, string[]>();
  const first = new Map<string, Book>(),
    registered = new Map<string, Book>();
  const anniversary = new Map<string, Book>(),
    december = new Map<string, string>();
  const latest = new Map<string, Book>(),
    earlier = new Map<string, Book>();
  const last = new Map<string, Book>();
  let previous: Book | undefined;
  const seasons: string[][] = [[], [], [], []];
  let rounds = 0;

  for (const [index, b] of done.entries()) {
    const { author: a, id, day } = b;
    for (const word of titles[index].title.match(/[月星雨雪花森海猫]/gu) ?? [])
      mark("window", word, [id], { keyword: word });

    const initial = b.title.match(/^[\s「」『』【】（）()]*(\p{Ideographic})/u)?.[1];
    if (initial) {
      const names = spines.get(initial) ?? new Map<string, string>();
      if (names.size < 3 && !names.has(b.title)) {
        names.set(b.title, id);
        spines.set(initial, names);
        if (names.size === 3) mark("spines", initial, [...names.values()], { initial });
      }
    }
    if (a && lists.has(id)) {
      const witnesses = crossings.get(a) ?? new Map<string, string>();
      for (const list of lists.get(id)!) {
        for (const [source, book] of witnesses) {
          if (book !== id && source !== list) {
            mark("crossing", a, [book, id], { listIds: [source, list] });
            break;
          }
        }
        // Two distinct source lists suffice to witness every future match.
        if (witnesses.size < 2 && !witnesses.has(list)) witnesses.set(list, id);
      }
      crossings.set(a, witnesses);
    }
    if (a && b.noted) {
      const ids = letters.get(a) ?? [];
      ids.push(id);
      letters.set(a, ids);
      if (ids.length === 3) mark("letters", a, [...ids].reverse());
    }
    if (b.noted && cards.has(id)) mark("card", id, [id]);
    if (!day) continue;

    const ym = day.slice(0, 7),
      year = day.slice(0, 4),
      md = day.slice(5);
    const month = Number(day.slice(5, 7));
    const wait = days(b.added, day);
    if (wait >= 90) mark("waiting", id, [id], { intervalDays: wait });
    mark("calendar", day.slice(8), [id], { completedOn: day });
    const neighbor = registered.get(b.added);
    if (!neighbor) registered.set(b.added, b);
    else if (neighbor.day!.slice(0, 7) !== ym)
      mark("neighbors", b.added, [id, neighbor.id], { registeredOn: b.added });
    const registeredMonth = b.added.slice(0, 7);
    if (
      (Number(year) - Number(b.added.slice(0, 4))) * 12 + month - Number(b.added.slice(5, 7)) ===
      1
    )
      mark("nextMonth", id, [id], { registeredMonth, completedMonth: ym });
    const echo = anniversary.get(md);
    if (!echo) anniversary.set(md, b);
    else if (echo.day!.slice(0, 4) !== year)
      mark("echo", md, [id, echo.id], { completionDates: [day, echo.day!] });
    if (month === 12 && !december.has(year)) december.set(year, id);
    const prior = december.get(String(Number(year) - 1));
    if (month === 1 && prior) mark("newYear", year, [id, prior], { newYear: Number(year) });
    if (b.favorite) {
      const season = Math.floor(month / 3) % 4;
      seasons[season].push(id);
      if (seasons.every((ids) => ids.length > rounds)) {
        const ids = seasons.map((ids) => ids[rounds]);
        mark("seasons", String(rounds), [id, ...ids.filter((i) => i !== id)]);
        rounds++;
      }
    }
    if (!a) continue;
    const authors = triangle.get(ym) ?? new Map<string, string>();
    if (authors.size < 3 && !authors.has(a)) {
      authors.set(a, id);
      triangle.set(ym, authors);
      if (authors.size === 3)
        mark("triangle", ym, [...authors.values()].reverse(), { completedMonth: ym });
    }
    const initialBook = first.get(a);
    if (!initialBook) first.set(a, b);
    else {
      const elapsed = days(initialBook.day!, day);
      if (elapsed >= 180) mark("reunion", a, [id, initialBook.id], { intervalDays: elapsed });
    }
    const newest = latest.get(a);
    if (newest && newest.day! < day) earlier.set(a, newest);
    const passed = earlier.get(a);
    if (passed && passed.added > b.added) mark("overtake", a, [id, passed.id]);
    if (!newest || newest.added < b.added) latest.set(a, b);

    const priorBook = last.get(a);
    if (priorBook && previous && previous.author !== a)
      mark("detour", a, [id, previous.id, priorBook.id]);
    last.set(a, b);
    previous = b;
  }
  for (const { id, completion } of journeys)
    mark("journey", id, completion.ids, { completedOn: completion.day, listIds: [id] });
  return awards;
}

// Called only on a successful non-completed -> completed transition under lockReader.
export async function completeLists(tx: Transaction, owner: string, bookId: string) {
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
      .innerJoin(bookCollections, eq(bookCollections.id, bookCollectionItems.collectionId))
      .where(eq(bookCollections.userId, userId));
    const lists = await tx
      .select({ id: readingLists.id, completion: readingLists.sealCompletion })
      .from(readingLists)
      .where(and(eq(readingLists.userId, userId), sql`${readingLists.sealCompletion} is not null`))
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
    const awards = milestones(
      rows,
      new Set(cards.map((c) => c.id)),
      journeys,
      await listLinks(tx, userId),
    );
    if (!hasAccess(m)) return null;
    await insertAwards(tx, userId, awards);
    return (await stampsFor(tx, userId)).filter((s) => sealKinds.has(s.code));
  });
}
