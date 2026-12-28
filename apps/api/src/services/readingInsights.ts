import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { books, userBooks } from "../db/schema.js";

export const todayJST = (now = Date.now()) =>
  new Date(now + 9 * 3600000).toISOString().slice(0, 10);
export function label(raw: string | null) {
  const s = raw?.normalize("NFC").trim();
  return !s || s === "–" || s === "著者・サークル名未登録" ? "" : s;
}

export async function studyBooks(
  conn: Pick<typeof db, "select">,
  userId: string,
) {
  const rows = await conn
    .select({
      id: userBooks.id,
      title: books.title,
      author: books.author,
      publisher: books.publisher,
      series: books.series,
      sale: books.salesDate,
      day: userBooks.completedAt,
      status: userBooks.status,
      added: sql<string>`to_char(${userBooks.createdAt} at time zone 'Asia/Tokyo','YYYY-MM-DD')`,
      noted: sql<boolean>`coalesce(${userBooks.review} ~ '[^[:space:]　]',false)`,
      rating: userBooks.rating,
      favorite: userBooks.isFavorite,
    })
    .from(userBooks)
    .innerJoin(books, eq(books.id, userBooks.bookId))
    .where(
      and(
        eq(userBooks.userId, userId),
        inArray(userBooks.status, ["COMPLETED", "WANT_TO_READ"]),
      ),
    )
    .orderBy(userBooks.completedAt, userBooks.id);
  return rows.map((b) => ({
    ...b,
    author: label(b.author),
    publisher: label(b.publisher),
    series: label(b.series),
  }));
}
export type StudyBook = Awaited<ReturnType<typeof studyBooks>>[number];
function ranking(rows: StudyBook[], key: "author" | "publisher") {
  const map = new Map<string, number>();
  for (const row of rows)
    if (row[key]) map.set(row[key], (map.get(row[key]) ?? 0) + 1);
  return Array.from(map, ([name, count]) => ({ name, count })).sort(
    (a, b) =>
      b.count - a.count ||
      a.name.localeCompare(b.name, "ja") ||
      (a.name < b.name ? -1 : 1),
  );
}
function summary(rows: StudyBook[]) {
  const ratings = rows.filter(
    (b) => Number.isInteger(b.rating) && b.rating! >= 1 && b.rating! <= 5,
  );
  return {
    books: rows.length,
    days: new Set(rows.map((b) => b.day)).size,
    noted: rows.filter((b) => b.noted).length,
    favorite: rows.filter((b) => b.favorite).length,
    rated: ratings.length,
    high: ratings.filter((b) => b.rating! >= 4).length,
  };
}
export function insights(
  rows: StudyBook[],
  year: number,
  month: number | null,
  today = todayJST(),
) {
  const prefix = (y: number) =>
    String(y).padStart(4, "0") +
    (month ? "-" + String(month).padStart(2, "0") : "");
  const period = prefix(year),
    future = period > today.slice(0, period.length);
  const through = today.startsWith(period) ? today : null;
  const done = rows.filter((b) => b.status === "COMPLETED");
  const select = (y: number) =>
    future
      ? []
      : done.filter(
          (b) =>
            b.day?.startsWith(prefix(y)) &&
            (!through || b.day.slice(5) <= through.slice(5)),
        );
  const current = select(year);
  const weekdays = Array<number>(7).fill(0);
  for (const book of current)
    weekdays[(new Date(book.day! + "T00:00:00Z").getUTCDay() + 6) % 7]++;
  const authors = ranking(current, "author"),
    publishers = ranking(current, "publisher");
  const prior = new Set(
    done.filter((b) => b.day && b.day < period).map((b) => b.author),
  );
  const waiting = new Map(
    rows
      .filter((b) => b.status === "WANT_TO_READ")
      .map((b) => [b.author, b.id]),
  );
  return {
    year,
    month,
    through,
    future,
    undated: future ? 0 : done.filter((b) => !b.day).length,
    current: summary(current),
    previous: summary(select(year - 1)),
    weekdays,
    authorCount: authors.length,
    newAuthors: authors.filter((a) => !prior.has(a.name)).length,
    authors: authors.slice(0, 5),
    publishers: publishers.slice(0, 5),
    nextId: authors.map((a) => waiting.get(a.name)).find(Boolean) ?? null,
  };
}
