import type { RakutenBookItem } from "./fetchRakutenBooks";
import {
  getBookSearchScore,
  type BookSearchField,
} from "../../../../packages/shared/catalog.mjs";
export {
  getBookSearchScore,
  normalizeBookSearchText,
  type BookSearchField,
} from "../../../../packages/shared/catalog.mjs";

/** ISBNごとに重複を取り除き、関連度の高い順に並べる。 */
export const rankBookSearchResults = (
  books: RakutenBookItem[],
  keyword: string,
  searchField: BookSearchField,
) => {
  const uniqueBooks = new Map<string, RakutenBookItem>();

  for (const book of books) {
    if (!uniqueBooks.has(book.isbn)) {
      uniqueBooks.set(book.isbn, book);
    }
  }

  return [...uniqueBooks.values()]
    .map((book, index) => ({
      book,
      index,
      score: getBookSearchScore(book, keyword, searchField),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ book }) => book);
};
