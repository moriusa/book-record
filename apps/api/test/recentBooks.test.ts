import assert from "node:assert/strict";
import { test } from "node:test";
import { recommendRecentBooks } from "../src/lib/recommendRecentBooks.js";
import { collectRecentBookSupplement } from "../src/lib/recentBookSupplement.js";

const book = {
  isbn: "9780140328721",
  title: "一冊目",
  author: "著者 A",
  releaseDate: "2026-01-01",
  approximate: false,
  imageUrl: "",
};
const related = { ...book, isbn: "9780306406157", author: "著者Ａ" };
const general = { ...book, isbn: "9784815641597", author: "著者B" };

test("recommendations prioritize the reader's authors and exclude owned ISBNs", () => {
  const result = recommendRecentBooks(
    [{ ...book, isFavorite: true, status: "COMPLETED", rating: 5 }],
    [general, book, related],
    [general],
    ["978-0-14-032872-1"],
  );
  assert.equal(result.personalized, true);
  assert.equal(result.relatedCount, 1);
  assert.deepEqual(result.books, [related, general]);
});

test("without preferences, the public feed comes first and duplicates are removed", () => {
  const result = recommendRecentBooks(
    [],
    [book, general, related],
    [general],
    [book.isbn],
  );
  assert.equal(result.personalized, false);
  assert.deepEqual(result.books, [general, related]);
});

test("a rate limit preserves recent candidates and the page to retry", async (t) => {
  process.env.RAKUTEN_APPLICATION_ID = "test";
  process.env.RAKUTEN_ACCESS_KEY = "test";
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 429 }),
  );
  const result = await collectRecentBookSupplement(
    { key: "mystery", id: "001004001" },
    [book],
    2,
    new Date("2026-01-02T00:00:00Z"),
  );
  assert.deepEqual(result.interruption, { page: 2, reason: 429 });
  assert.equal(result.nextPage, 2);
  assert.deepEqual(result.books, [book]);
});
