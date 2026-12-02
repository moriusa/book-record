import { setTimeout as delay } from "node:timers/promises";
import { eligibleRecentBooks } from "./recentBookRotation.js";
import {
  rakutenGenreIds,
  type RecentBookSupplementGenre,
} from "./recentBookSubgenres.js";
import {
  parseReleaseDate,
  RakutenBookSearchError,
  rakutenRecentBooksRequestIntervalMs,
  recentBookFromRakuten,
  recentBookWindow,
  recentBooksDisplayCount,
  searchRakutenBooks,
  type RecentBook,
} from "./recentBooks.js";

const pagesPerRun = 3;
const maxPage = 100;

type SupplementTarget = {
  subgenre: RecentBookSupplementGenre;
  fresh: number;
  interestedUsers: number;
  previous?: { refreshedOn: string };
};

export function dueForRecentBookSupplement(
  target: SupplementTarget,
  now: Date,
) {
  const { today, from: staleOn } = recentBookWindow(now, 15);
  const refreshedOn = target.previous?.refreshedOn;
  return (
    refreshedOn !== today &&
    (target.fresh < recentBooksDisplayCount ||
      !refreshedOn ||
      refreshedOn <= staleOn)
  );
}

export function selectRecentBookSupplementTargets<T extends SupplementTarget>(
  targets: T[],
  now: Date,
  usedUpper: number,
  usedDetail: number,
) {
  const { from: overdueOn } = recentBookWindow(now, 29);
  const overdue = (target: T) =>
    Boolean(target.previous && target.previous.refreshedOn <= overdueOn);
  const priorDate = (target: T) => target.previous?.refreshedOn ?? "";
  const queue = targets
    .filter((target) => dueForRecentBookSupplement(target, now))
    .sort(
      (a, b) =>
        Number(overdue(b)) - Number(overdue(a)) ||
        (overdue(a) ? priorDate(a).localeCompare(priorDate(b)) : 0) ||
        Number(b.fresh < recentBooksDisplayCount) -
          Number(a.fresh < recentBooksDisplayCount) ||
        b.interestedUsers - a.interestedUsers ||
        priorDate(a).localeCompare(priorDate(b)) ||
        a.fresh - b.fresh,
    );
  const remaining = Math.max(0, 3 - usedUpper - usedDetail);
  const upper = queue
    .filter(({ subgenre }) => subgenre.id.length === 6)
    .slice(0, Math.max(0, 1 - usedUpper));
  const detail = queue
    .filter(({ subgenre }) => subgenre.id.length === 9)
    .slice(0, Math.max(0, 2 - usedDetail));
  const selected = new Set([...upper, ...detail]);
  return [
    ...queue.filter((target) => selected.has(target)),
    ...queue.filter((target) => !selected.has(target)),
  ].slice(0, remaining);
}

export async function collectRecentBookSupplement(
  subgenre: RecentBookSupplementGenre,
  previous: RecentBook[],
  start: number,
  now: Date,
) {
  const { from, today } = recentBookWindow(now);
  const candidates = new Map<string, RecentBook>();
  const previousByIsbn = new Map(previous.map((book) => [book.isbn, book]));
  let nextPage = start >= 1 && start <= maxPage ? start : 1;
  let pages = 0;
  let checked = 0;
  let matched = 0;
  let inStockMatched: number | undefined;
  let interruption:
    | { page: number; reason: number | "network error" }
    | undefined;
  while (pages < pagesPerRun) {
    if (pages > 0) await delay(rakutenRecentBooksRequestIntervalMs);
    // Preorders can fill many pages in these genres.
    const inStock = subgenre.inStockFirst && pages === 0;
    const page = inStock ? 1 : nextPage;
    let response: Awaited<ReturnType<typeof searchRakutenBooks>>;
    try {
      response = await searchRakutenBooks({
        booksGenreId: subgenre.id,
        sort: "-releaseDate",
        hits: "30",
        page: String(page),
        ...(inStock ? { availability: "1" } : {}),
      });
    } catch (error) {
      if (!(error instanceof RakutenBookSearchError)) throw error;
      interruption = { page, reason: error.status ?? "network error" };
      break;
    }
    const { items, pageCount } = response;
    if (
      typeof pageCount !== "number" ||
      !Number.isInteger(pageCount) ||
      pageCount < 0
    ) {
      throw new Error("Rakuten returned an invalid page count");
    }
    pages++;
    checked += items.length;
    for (const item of items) {
      const book = recentBookFromRakuten(item, from, today);
      if (
        book &&
        rakutenGenreIds(book.booksGenreId).some((id) =>
          id.startsWith(subgenre.id),
        )
      ) {
        const known = previousByIsbn.get(book.isbn);
        candidates.set(book.isbn, {
          ...book,
          discoveredOn: known ? known.discoveredOn : today,
        });
        matched++;
      }
    }
    if (inStock) {
      inStockMatched = candidates.size;
      if (inStockMatched >= recentBooksDisplayCount) break;
      // The broader search can still find released titles that are out of stock.
      continue;
    }
    // Pages of future releases are traversed. Only an old or exhausted page rewinds the search.
    const pastWindow = items.every((item) => {
      const release = parseReleaseDate(item.salesDate ?? "");
      return release !== null && release.releaseDate < from;
    });
    if (pastWindow || nextPage >= Math.min(pageCount, maxPage)) {
      nextPage = 1;
      break;
    }
    nextPage++;
  }

  const books = eligibleRecentBooks(
    [...previous, ...candidates.values()],
    now,
  ).slice(0, 60);
  return {
    books,
    nextPage,
    pages,
    checked,
    matched,
    inStockMatched,
    interruption,
  };
}
