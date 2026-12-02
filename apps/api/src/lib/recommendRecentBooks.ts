import { recentBooksDisplayCount, type RecentBook } from "./recentBooks.js";
import { recentBookGenreLevels } from "./recentBookSubgenres.js";

export type PreferenceBook = {
  isbn: string;
  author: string;
  booksGenreId?: string | null;
  status: string;
  isFavorite: boolean;
  rating: number | null;
};

const normalizeIsbn = (isbn: string) => isbn.replace(/[-\s]/g, "");
const normalizeAuthor = (author: string) =>
  author.normalize("NFKC").replace(/\s/g, "").toLowerCase();

export const recentBookPreferenceStatusWeights = {
  WANT_TO_READ: 2,
  READING: 1,
} as const;

function strength(book: PreferenceBook) {
  // Multiple actions on one book should not make it count as several books.
  if (book.isFavorite) return 4;
  if ((book.rating ?? 0) >= 4) return 3;
  if (book.status === "WANT_TO_READ" || book.status === "READING") {
    return recentBookPreferenceStatusWeights[book.status];
  }
  return 0;
}

function increase(scores: Map<string, number>, key: string, weight: number) {
  scores.set(key, (scores.get(key) ?? 0) + weight);
}

function topInterests(scores: Map<string, number>) {
  return new Map(
    [...scores]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 3),
  );
}

export function recommendRecentBooks(
  preferences: readonly PreferenceBook[],
  candidates: readonly RecentBook[],
  generalFeed: readonly RecentBook[],
  ownedIsbns: readonly string[],
  previousIsbns: readonly string[] = [],
) {
  const available = new Map(
    candidates.map((book) => [normalizeIsbn(book.isbn), book]),
  );
  const owned = new Set(ownedIsbns.map(normalizeIsbn));
  const shown = new Set(previousIsbns);
  const exactGenres = new Map<string, number>();
  const detailGenres = new Map<string, number>();
  const upperGenres = new Map<string, number>();
  const authors = new Map<string, number>();
  for (const book of preferences) {
    const weight = strength(book);
    if (!weight) continue;
    const author = normalizeAuthor(book.author);
    if (author && author !== "著者・サークル名未登録") {
      increase(authors, author, weight);
    }

    const knownGenres =
      book.booksGenreId ??
      available.get(normalizeIsbn(book.isbn))?.booksGenreId;
    const { exact, detail, upper } = recentBookGenreLevels(knownGenres);
    for (const id of exact) increase(exactGenres, id, weight);
    for (const id of detail) increase(detailGenres, id, weight);
    for (const id of upper) increase(upperGenres, id, weight);
  }
  const preferredExact = topInterests(exactGenres);
  const preferredDetail = topInterests(detailGenres);
  const preferredUpper = topInterests(upperGenres);
  const preferredAuthors = topInterests(authors);
  const highestScore = (ids: Set<string>, scores: Map<string, number>) =>
    Math.max(0, ...Array.from(ids, (id) => scores.get(id) ?? 0));
  const ranked = [...available.entries()]
    .filter(([isbn]) => !owned.has(isbn))
    .map(([, book]) => {
      const genres = recentBookGenreLevels(book.booksGenreId);
      const author = preferredAuthors.get(normalizeAuthor(book.author)) ?? 0;
      const exact = highestScore(genres.exact, preferredExact);
      const detail = highestScore(genres.detail, preferredDetail);
      const score = Math.max(exact * 3, detail * 2) + author * 3;
      const upper = highestScore(genres.upper, preferredUpper);
      return { book, score, upper };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        (a.score === 0 ? b.upper - a.upper : 0) ||
        Number(shown.has(a.book.isbn)) - Number(shown.has(b.book.isbn)) ||
        (b.book.discoveredOn ?? b.book.releaseDate).localeCompare(
          a.book.discoveredOn ?? a.book.releaseDate,
        ) ||
        b.book.releaseDate.localeCompare(a.book.releaseDate),
    );

  if (!ranked.some(({ score, upper }) => score > 0 || upper > 0)) {
    const fallback = new Map<string, RecentBook>();
    for (const book of [...generalFeed, ...candidates]) {
      const isbn = normalizeIsbn(book.isbn);
      if (!owned.has(isbn) && !fallback.has(isbn)) fallback.set(isbn, book);
      if (fallback.size === recentBooksDisplayCount) break;
    }
    return {
      books: [...fallback.values()],
      personalized: false,
      relatedCount: 0,
    };
  }
  const displayed = ranked.slice(0, recentBooksDisplayCount);
  return {
    books: displayed.map(({ book }) => book),
    personalized: true,
    relatedCount: displayed.filter(({ score, upper }) => score > 0 || upper > 0)
      .length,
  };
}
