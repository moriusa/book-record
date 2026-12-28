export type BookSearchField = "title" | "isbn" | "author";
export function isValidIsbn(isbn: string): boolean;
export function normalizeBookSearchText(value: string): string;
export function getBookSearchScore(
  book: Record<BookSearchField, string>,
  keyword: string,
  searchField: BookSearchField,
): number;
export function needsTitleFallback(
  title: string,
  items: { title: string; isbn: string }[],
): boolean;
