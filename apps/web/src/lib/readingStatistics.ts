import type { Book, BookStatus } from "@/types/book";

type CompletedBook = { book: Book; date: string };

const hasReadingDate = (date: string | null): date is string => {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
};

export function summarizeBookshelf(books: Book[], currentYear: number) {
  const statusCounts: Record<BookStatus, number> = {
    WANT_TO_READ: 0,
    READING: 0,
    COMPLETED: 0,
    ON_HOLD: 0,
  };
  const dated: CompletedBook[] = [];
  const undated: Book[] = [];
  const years = new Set([currentYear]);

  for (const book of books) {
    statusCounts[book.status]++;
    if (book.status !== "COMPLETED") continue;

    if (hasReadingDate(book.completedAt)) {
      dated.push({ book, date: book.completedAt });
      years.add(Number(book.completedAt.slice(0, 4)));
    } else {
      undated.push(book);
    }
  }

  dated.sort((a, b) => a.date.localeCompare(b.date));
  return {
    statusCounts,
    dated,
    undated,
    years: [...years].sort((a, b) => b - a),
  };
}

export function summarizeReadingYear(dated: CompletedBook[], year: number) {
  const entries = dated.filter(({ date }) => Number(date.slice(0, 4)) === year);
  const months = Array.from({ length: 12 }, () => [] as Book[]);

  for (const { book, date } of entries) {
    months[Number(date.slice(5, 7)) - 1].push(book);
  }

  return { books: entries.map(({ book }) => book), months };
}

export function summarizeReadingRatings(books: Book[]) {
  const ratings = [0, 0, 0, 0, 0];
  let ratedCount = 0;
  let ratingSum = 0;

  for (const { rating } of books) {
    if (
      rating !== null &&
      Number.isInteger(rating) &&
      rating >= 1 &&
      rating <= 5
    ) {
      ratings[rating - 1]++;
      ratedCount++;
      ratingSum += rating;
    }
  }

  return {
    ratings,
    ratedCount,
    averageRating: ratedCount ? ratingSum / ratedCount : null,
  };
}
