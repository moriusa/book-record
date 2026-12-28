import type { Handler } from "hono";
import type { AppEnv } from "../types/hono.js";
import {
  getBookSearchScore,
  needsTitleFallback,
} from "../../../../packages/shared/catalog.mjs";
import { isbn13 } from "../lib/isbn.js";
import {
  RakutenBookSearchError,
  searchRakutenBooks,
} from "../lib/recentBooks.js";

const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : undefined;

export const searchBooks: Handler<AppEnv> = async (c) => {
  const { field = "title", keyword, page = "1" } = c.req.query();
  const term =
    field === "isbn" ? isbn13(keyword) : keyword?.normalize("NFKC").trim();
  if (
    !term ||
    !["title", "isbn", "author"].includes(field) ||
    !/^([1-9]\d?|100)$/.test(page)
  ) {
    return c.json({ message: "検索条件を確認してください。" }, 400);
  }
  if (!process.env.RAKUTEN_APPLICATION_ID || !process.env.RAKUTEN_ACCESS_KEY)
    return c.json({ message: "現在、検索を利用できません。" }, 503);
  const params = { page, hits: "30", sort: "sales" };
  try {
    let result = await searchRakutenBooks(
      { ...params, [field]: term },
      "search",
    );
    if (
      result.count === 0 ||
      (field === "title" && needsTitleFallback(term, result.items))
    )
      result = await searchRakutenBooks(
        { ...params, keyword: term },
        "fallback",
      );
    const seen = new Set<string>();
    const items = result.items
      .flatMap((row) => {
        const isbn = isbn13(row?.isbn),
          title = text(row?.title);
        if (
          !isbn ||
          !title ||
          seen.has(isbn) ||
          (field === "isbn" && isbn !== term)
        )
          return [];
        const book = { isbn, title, author: text(row.author) ?? "" };
        const searchScore = getBookSearchScore(
          book,
          term,
          field === "isbn" || field === "author" ? field : "title",
        );
        if (!searchScore) return [];
        seen.add(isbn);
        return [
          {
            ...book,
            searchScore,
            publisherName: text(row.publisherName),
            seriesName: text(row.seriesName),
            salesDate: text(row.salesDate),
            largeImageUrl: text(row.largeImageUrl),
            itemCaption: text(row.itemCaption),
            size: text(row.size),
            booksGenreId: text(row.booksGenreId),
          },
        ];
      })
      .sort((a, b) => b.searchScore - a.searchScore);
    const current = Number(page);
    return c.json({
      items,
      nextPage:
        field !== "isbn" && current < Math.min(100, result.pageCount ?? 0)
          ? current + 1
          : null,
    });
  } catch (error) {
    if (error instanceof RakutenBookSearchError && error.status === 429)
      return c.json({ message: "時間をおいて検索してください。" }, 429);
    return c.json({ message: "書籍情報を取得できませんでした。" }, 502);
  }
};
