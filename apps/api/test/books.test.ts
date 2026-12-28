import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import {
  books,
  recentBookRecommendations,
  userBooks,
  users,
} from "../src/db/schema.js";
import {
  recommendationInputsQuery,
  type RecommendationInputs,
} from "../src/db/recommendationInputs.js";
import { createBooksRouter } from "../src/routes/books.js";

const client = new PGlite();
const db = drizzle(client);
const sample = {
  isbn: "9780140328721",
  title: "サンプル",
  author: "著者",
  status: "WANT_TO_READ",
};
const second = { ...sample, isbn: "9780306406157", title: "二冊目" };

let readers: (typeof users.$inferSelect)[];
before(async () => {
  await migrate(db, { migrationsFolder: "./drizzle" });
  readers = await db
    .insert(users)
    .values([{ cognitoSub: "A" }, { cognitoSub: "B" }])
    .returning();
});
beforeEach(async () => {
  await client.exec("TRUNCATE books CASCADE");
});
after(() => client.close());

test("recommendations read one reader's preferences, full ownership and rotation in one query", async () => {
  const [reader, other] = await db
    .insert(users)
    .values([{ cognitoSub: "feed-A" }, { cognitoSub: "feed-B" }])
    .returning();
  const history = {
    shownOn: "2026-12-01",
    shownIsbns: [second.isbn],
    previousIsbns: [sample.isbn],
  };
  await db
    .insert(recentBookRecommendations)
    .values({ userId: reader.id, ...history });
  const titles = await db
    .insert(books)
    .values([
      { ...sample, isbn: "978-0 14-032872-1" },
      second,
      ...Array.from({ length: 121 }, (_, i) => ({
        isbn: String(i),
        title: "test",
        author: "writer",
        booksGenreId: "001001",
      })),
    ])
    .returning();
  await db.insert(userBooks).values(
    titles.map(({ id }, i) => ({
      userId: i === 1 ? other.id : reader.id,
      bookId: id,
      status: i < 2 || i > 120 ? "COMPLETED" : "READING",
      rating: i === 121 ? 4 : null,
      isFavorite: i === 122,
      updatedAt: new Date(2026, 0, 1, 0, i),
    })),
  );
  const read = async (id: string) => {
    const { rows } = await db.execute<RecommendationInputs>(
      recommendationInputsQuery(id, [sample.isbn, second.isbn, "0"]),
    );
    assert.equal(rows.length, 1);
    return rows[0];
  };
  const result = await read(reader.id);
  assert.deepEqual(result.history, history);
  assert.deepEqual(result.owned.sort(), ["0", "978-0 14-032872-1"]);
  assert.deepEqual(
    result.preferences.map((p) => p.isbn),
    Array.from({ length: 120 }, (_, i) => String(120 - i)),
  );
  assert.deepEqual(result.preferences[0], {
    isbn: "120",
    author: "writer",
    booksGenreId: "001001",
    status: "COMPLETED",
    isFavorite: true,
    rating: null,
  });
  assert.equal(result.preferences[1].rating, 4);
  assert.deepEqual(await read(other.id), {
    preferences: [],
    owned: [second.isbn],
    history: null,
  });
  assert.deepEqual(await read(readers[0].id), {
    preferences: [],
    owned: [],
    history: null,
  });
});

const app = createBooksRouter(db, async (c, next) => {
  c.set("user", readers[c.req.header("X-Test-Reader") === "B" ? 1 : 0]);
  await next();
});

function request(method: string, path: string, body?: unknown, reader = "A") {
  return app.request(path, {
    method,
    headers: { "Content-Type": "application/json", "X-Test-Reader": reader },
    body: JSON.stringify(body),
  });
}

function configureLocalAuth() {
  process.env.COGNITO_USER_POOL_ID = "ap-northeast-1_example";
  process.env.COGNITO_CLIENT_ID = "test";
  process.env.COGNITO_DOMAIN = "https://example.invalid";
  process.env.DATABASE_URL = "postgres://unused.invalid/test";
}

test("the real auth middleware rejects missing credentials before parsing a book", async () => {
  configureLocalAuth();
  const { authMiddleware } = await import("../src/middleware/auth.js");
  const protectedApp = createBooksRouter(db, authMiddleware);
  for (const method of ["GET", "POST", "PATCH", "DELETE"]) {
    const path = method === "GET" || method === "POST" ? "/" : "/invalid";
    assert.equal((await protectedApp.request(path, { method })).status, 401);
  }
});

test("user lookup is private, owner-only and never provisions a reader", async (t) => {
  configureLocalAuth();
  const { CognitoJwtVerifier } = await import("aws-jwt-verify");
  const { JwtParseError } = await import("aws-jwt-verify/error");
  const { db: apiDb } = await import("../src/db/index.js");
  const { default: profiles } = await import("../src/routes/users.js");
  const reads = t.mock.method(apiDb, "select", db.select.bind(db));
  const before = await db.select().from(users);
  t.mock.method(CognitoJwtVerifier.prototype, "verify", async (token: string) => {
    if (token === "invalid") throw new JwtParseError("invalid");
    return { sub: token, username: "Google_test" };
  });
  const path = "/" + readers[0].id;
  const lookup = async (token?: string) => {
    const response = await profiles.request(path, {
      headers: token ? { Authorization: "Bearer " + token } : {},
    });
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    return { status: response.status, data: await response.json() };
  };
  assert.equal((await lookup()).status, 401);
  assert.equal((await lookup("invalid")).status, 401);
  assert.equal(reads.mock.callCount(), 0);
  const owner = await lookup("A");
  assert.equal(owner.status, 200);
  assert.equal(owner.data.id, readers[0].id);
  const denied = { status: 404, data: { code: "ACCOUNT_NOT_FOUND" } };
  assert.deepEqual(await lookup("B"), denied);
  assert.deepEqual(await lookup("unregistered"), denied);
  assert.deepEqual(await db.select().from(users), before);
});

test("registration shares a catalog entry but prevents duplicate records per reader", async () => {
  const created = await request("POST", "/", {
    ...sample,
    review: "自分のメモ",
  });
  assert.equal(created.status, 201);
  const record = await created.json();
  assert.equal(record.isbn, sample.isbn);
  assert.equal(record.status, sample.status);
  assert.equal(
    (await request("POST", "/", { ...sample, isbn: "978-0-14-032872-1" }))
      .status,
    409,
  );
  assert.equal((await request("POST", "/", sample, "B")).status, 201);
  assert.equal((await db.select().from(books)).length, 1);
  assert.deepEqual(await (await request("GET", "/")).json(), [record]);
  const other = await (await request("GET", "/", undefined, "B")).json();
  assert.equal(other.length, 1);
  assert.equal(other[0].review, null);
});

test("another reader cannot list, read, modify or delete a private record", async () => {
  const { id } = await (await request("POST", "/", sample)).json();
  assert.deepEqual(
    await (
      await request("GET", "/?isbn=" + sample.isbn, undefined, "B")
    ).json(),
    [],
  );
  for (const method of ["GET", "PATCH", "DELETE"]) {
    const body = method === "PATCH" ? { rating: 1 } : undefined;
    assert.equal((await request(method, "/" + id, body, "B")).status, 404);
  }
  assert.equal((await (await request("GET", "/" + id)).json()).rating, null);
});

test("partial updates preserve omitted fields and deletion removes the record", async () => {
  const { id } = await (await request("POST", "/", sample)).json();
  const path = "/" + id;
  const patch = { status: "COMPLETED", completedAt: "2024-02-29", rating: 5 };
  assert.equal((await request("PATCH", path, patch)).status, 200);
  const updated = await (
    await request("PATCH", path, { review: "読了" })
  ).json();
  assert.equal(updated.completedAt, patch.completedAt);
  assert.equal(updated.status, patch.status);
  assert.equal(updated.rating, 5);
  assert.equal(updated.review, "読了");
  const reopened = await (
    await request("PATCH", path, { status: "READING" })
  ).json();
  assert.equal(reopened.completedAt, null);
  assert.equal((await request("DELETE", path)).status, 200);
  assert.equal((await request("GET", path)).status, 404);
});

test("invalid JSON, IDs, record fields and catalog data are rejected", async () => {
  assert.equal(
    (await app.request("/", { method: "POST", body: "{" })).status,
    400,
  );
  assert.equal((await request("GET", "/invalid")).status, 400);
  for (const invalid of [
    { status: "unknown" },
    { rating: 0 },
    { rating: 6 },
    { rating: 1.5 },
    { completedAt: "2025-02-29" },
    { review: false },
    { title: "  " },
    { author: 42 },
    { isbn: "9780140328722" },
    { title: "本".repeat(256) },
  ]) {
    assert.equal(
      (await request("POST", "/", { ...sample, ...invalid })).status,
      400,
    );
  }
  assert.equal((await request("POST", "/manual", { title: "  " })).status, 400);
  assert.deepEqual(await db.select().from(books), []);
  const { id } = await (await request("POST", "/", sample)).json();
  for (const invalid of [
    {},
    { userId: readers[1].id },
    { status: "unknown" },
    { rating: "5" },
  ]) {
    assert.equal((await request("PATCH", "/" + id, invalid)).status, 400);
  }
});

test("manual titles are private and never appear in the catalog", async () => {
  const created = await request("POST", "/manual", { title: "  私家版  " });
  assert.equal(created.status, 201);
  const book = await created.json();
  assert.equal(book.title, "私家版");
  assert.equal(book.status, "WANT_TO_READ");
  assert.deepEqual(await (await request("GET", "/catalog")).json(), []);
  assert.equal((await request("GET", "/catalog/" + book.isbn)).status, 404);
  assert.equal(
    (await request("POST", "/", { ...sample, isbn: book.isbn }, "B")).status,
    400,
  );
});

test("bulk validates every entry before writing and reports existing ISBNs", async () => {
  for (const input of [
    [],
    Array(31).fill(sample),
    [sample, { ...second, status: "bad" }],
  ]) {
    assert.equal(
      (await request("POST", "/bulk", { books: input })).status,
      400,
    );
  }
  assert.deepEqual(await db.select().from(books), []);
  await request("POST", "/", sample);
  const result = await request("POST", "/bulk", {
    books: [sample, second, second],
  });
  assert.equal(result.status, 201);
  assert.deepEqual(await result.json(), {
    createdIsbns: [second.isbn],
    skippedIsbns: [sample.isbn],
  });
});

test("a failed record insert rolls back the new catalog entry", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  const staleSession = createBooksRouter(db, async (c, next) => {
    c.set("user", {
      ...readers[0],
      id: "00000000-0000-4000-8000-000000000000",
    });
    await next();
  });
  const stale = await staleSession.request("/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(sample),
  });
  assert.equal(stale.status, 401);
  // Fail after inserting the catalog row, not at the initial reader lock.
  await client.exec(
    "ALTER TABLE user_books ADD CONSTRAINT test_failure CHECK (review IS NULL)",
  );
  t.after(async () => {
    await client.exec("ALTER TABLE user_books DROP CONSTRAINT test_failure");
  });
  const res = await app.request("/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...sample, review: "private note" }),
  });
  assert.equal(res.status, 500);
  assert.deepEqual(await db.select().from(books), []);
  assert.doesNotMatch(
    JSON.stringify(log.mock.calls.map((call) => call.arguments)),
    /private note/,
  );
});
