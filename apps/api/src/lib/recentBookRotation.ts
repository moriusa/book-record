import {
  recentBooksDisplayCount,
  recentBookWindow,
  type RecentBook,
} from "./recentBooks.js";

function newestFirst(a: RecentBook, b: RecentBook) {
  return (
    b.releaseDate.localeCompare(a.releaseDate) || a.isbn.localeCompare(b.isbn)
  );
}

export function eligibleRecentBooks(books: RecentBook[], now: Date, days = 60) {
  const { from, today } = recentBookWindow(now, days);
  const byIsbn = new Map<string, RecentBook>();
  for (const book of books) {
    if (book.releaseDate < from || book.releaseDate > today) continue;
    const known = byIsbn.get(book.isbn);
    const preferred = !known?.booksGenreId || book.booksGenreId ? book : known;
    const discoveredOn = known
      ? [known.discoveredOn ?? "", book.discoveredOn ?? ""].sort()[0] ||
        undefined
      : book.discoveredOn;
    byIsbn.set(
      book.isbn,
      preferred.discoveredOn === discoveredOn
        ? preferred
        : { ...preferred, discoveredOn },
    );
  }
  return [...byIsbn.values()].sort(newestFirst);
}

export function rotateRecentBooks(
  candidates: RecentBook[],
  previouslyDisplayed: RecentBook[],
  previousCandidates: RecentBook[],
  now: Date,
) {
  const previousIds = new Set(previouslyDisplayed.map((book) => book.isbn));
  const knownIds = new Set(previousCandidates.map((book) => book.isbn));
  const newBooks: RecentBook[] = [];
  const otherBooks: RecentBook[] = [];
  const repeats: RecentBook[] = [];

  for (const book of eligibleRecentBooks(candidates, now)) {
    if (previousIds.has(book.isbn)) repeats.push(book);
    else if (knownIds.has(book.isbn)) otherBooks.push(book);
    else newBooks.push(book);
  }

  return [...newBooks, ...otherBooks, ...repeats]
    .slice(0, recentBooksDisplayCount)
    .sort(newestFirst);
}
