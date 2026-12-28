import assert from "node:assert/strict";
import { isbn13 } from "../src/lib/isbn.ts";

const isbn = "9784000000161",
  second = "9784000000178";
const sample = { isbn, title: "Sample", author: "Writer", status: "READING" };
const compact = "?view=compact";
const ids = (group) => group.items.map((row) => row.id);
const order = (expectedIds, orderedIds) => ({ expectedIds, orderedIds });

export async function phaseE(t, request, pool, logs) {
  const http = async (expected, ...args) => {
    const { status, data } = await request(...args);
    assert.equal(status, expected, args[1] + " " + args[0] + " got " + status);
    return data;
  };
  const search = (field, keyword, page = 1) =>
    "/books/search?" + new URLSearchParams({ field, keyword, page });
  await t.test(
    "search requires access token, settings and valid query",
    async () => {
      process.env.RAKUTEN_ACCESS_KEY = "";
      await http(401, search("title", "abc"), "GET", undefined, "invalid");
      await http(503, search("title", "abc"));
      for (const args of [
        ["isbn", "9784000000162"],
        ["isbn", "1920000000000"],
        ["isbn", "9790000000001"],
        ["isbn", "0306406151"],
        ["isbn", "abc"],
        ["unknown", "x"],
        ["author", " "],
        ["title", "a", 0],
        ["title", "a", 101],
        ["title", "a", 1.2],
      ])
        await http(400, search(...args));
      assert.equal(isbn13("0-8044-2957-X"), "9780804429573");
      process.env.RAKUTEN_APPLICATION_ID = "private-app";
      process.env.RAKUTEN_ACCESS_KEY = "private-key";
    },
  );
  await t.test(
    "ranking, normalization, pagination, ISBN precision, fallback and safe errors",
    async (sub) => {
      let response,
        urls = [];
      sub.mock.method(globalThis, "fetch", async (url, options) => {
        urls.push(new URL(url));
        assert.equal(options.headers.accessKey, "private-key");
        assert.ok(options.signal instanceof AbortSignal);
        return response();
      });
      const rows =
        (Items, pageCount = 2) =>
        () =>
          Response.json({ Items, pageCount, count: Items.length });
      response = rows([
        { ...sample, title: "The Sample", isbn: second },
        { ...sample, author: null },
        { ...sample, title: "duplicate Sample" },
        { ...sample, isbn: "1920000000000" },
        { ...sample, isbn: "9780306406157", title: " " },
      ]);
      const result = await http(200, search("title", "Ｓａｍｐｌｅ"));
      assert.equal(result.nextPage, 2);
      assert.deepEqual(
        result.items.map((i) => [i.isbn, i.searchScore, i.author]),
        [
          [isbn, 1000, ""],
          [second, 600, "Writer"],
        ],
      );
      assert.equal(urls.at(-1).searchParams.get("title"), "Sample");
      assert.equal(
        (await http(200, search("author", "writer", 2))).nextPage,
        null,
      );
      assert.equal(urls.at(-1).searchParams.get("author"), "writer");
      response = rows([sample, { isbn: "0-306-40615-2", title: "Test" }]);
      for (const value of [
        "０３０６４０６１５２",
        "0-306-40615-2",
        "978-0-306-40615-7",
        "9780306406157",
      ]) {
        const exact = await http(200, search("isbn", value));
        assert.equal(exact.nextPage, null);
        assert.deepEqual(
          exact.items.map((i) => i.isbn),
          ["9780306406157"],
        );
        assert.equal(urls.at(-1).searchParams.get("isbn"), "9780306406157");
      }
      response = rows([], 0);
      assert.deepEqual(await http(200, search("title", "private-search")), {
        items: [],
        nextPage: null,
      });
      assert.ok(urls.at(-1).pathname.includes("BooksTotal"));
      response = () => new Response("private-body", { status: 429 });
      await http(429, search("title", "private-search"));
      response = () =>
        Promise.reject(new DOMException("private-url", "TimeoutError"));
      await http(502, search("title", "private-search"));
      response = () => Response.json({ bad: "private-body" });
      await http(502, search("title", "private-search"));
      assert.doesNotMatch(
        logs.join(" "),
        /private-(search|app|key|url|body)|openapi\.rakuten/,
      );
    },
  );
  let foreign;
  await t.test(
    "manual PUT and Web POST serialize normalized keys, preserve details and allow re-entry",
    async () => {
      const url = "/books/manual";
      const input = {
        title: " ＡＢＣ ",
        author: " Writer ",
        publisherName: "Ｐress",
      };
      const race = await Promise.all([
        request(url, "PUT", input),
        request(
          url,
          "PUT",
          { title: "abc", author: "writer", publisherName: "press" },
          "ios",
        ),
      ]);
      assert.deepEqual(race.map((r) => r.status).sort(), [200, 201]);
      assert.equal(race[0].data.book.id, race[1].data.book.id);
      const path = "/books/" + race[0].data.book.id;
      const record = await http(200, path, "PATCH", {
        rating: 4,
        review: "private-review",
        status: "COMPLETED",
        completedAt: "2026-01-01",
      });
      await http(200, "/reading-lists/favorites/" + record.id, "PUT", {
        isFavorite: true,
      });
      const latest = await http(200, path);
      assert.deepEqual(await http(200, url, "PUT", input), {
        created: false,
        book: latest,
      });
      await http(409, url, "POST", input);
      assert.deepEqual(await http(200, path), latest);
      foreign = (await http(201, url, "PUT", input, "other")).book;
      assert.notEqual(foreign.id, latest.id);
      await http(200, path, "DELETE");
      assert.notEqual((await http(201, url, "PUT", input)).book.id, latest.id);
      const web = await http(201, url, "POST", { title: "missing" });
      assert.equal(
        (
          await http(200, url, "PUT", {
            title: "missing",
            author: " ",
            publisherName: null,
          })
        ).book.id,
        web.id,
      );
      const pair = await Promise.all(
        ["PUT", "POST"].map((method) =>
          request(url, method, { title: "parallel" }),
        ),
      );
      assert.equal(pair.filter((r) => r.status === 201).length, 1);
      assert.equal(
        (await http(200, "/books")).filter((r) => r.title === "parallel")
          .length,
        1,
      );
    },
  );
  await t.test(
    "legacy non-ISBN catalog number can only be read from own shelf",
    async () => {
      const legacy = "1920000000000";
      await pool.query(
        "with entry as (insert into books(isbn,title,author) values ($1,'legacy','') returning id) insert into user_books(user_id,book_id,status) select u.id,e.id,'READING' from users u cross join entry e where u.cognito_sub='reader'",
        [legacy],
      );
      assert.equal((await http(200, "/books?isbn=" + legacy))[0].isbn, legacy);
      assert.deepEqual(
        await http(200, "/books?isbn=" + legacy, "GET", undefined, "other"),
        [],
      );
      await http(400, "/books", "POST", { ...sample, isbn: legacy });
    },
  );
  let book, records;
  await t.test(
    "catalog conflict and canonical ISBN lookup scoped to reader",
    async () => {
      const race = await Promise.all([
        request("/books", "POST", sample),
        request(
          "/books",
          "POST",
          { ...sample, isbn: "978-4-00-000016-1" },
          "ios",
        ),
      ]);
      assert.deepEqual(race.map((r) => r.status).sort(), [201, 409]);
      book = race.find((r) => r.status === 201).data;
      assert.equal(book.readingRevision, 0);
      assert.deepEqual(await http(200, "/books?isbn=" + isbn), [book]);
      assert.deepEqual(
        await http(200, "/books?isbn=" + isbn, "GET", undefined, "other"),
        [],
      );
      assert.notEqual(
        (await http(201, "/books", "POST", sample, "other")).id,
        book.id,
      );
      await http(400, "/books", "POST", { ...sample, isbn: foreign.isbn });
      await http(400, "/books?isbn=");
      await http(200, "/books/" + book.id, "PATCH", {
        status: "COMPLETED",
        rating: 5,
        review: "private-review",
        completedAt: "2026-12-01",
      });
      await http(200, "/reading-lists/favorites/" + book.id, "PUT", {
        isFavorite: true,
      });
      book = await http(200, "/books/" + book.id);
      await http(409, "/books", "POST", sample);
    },
  );
  const bulk = "/books/bulk";
  const batch = Array.from({ length: 30 }, (_, i) => {
    const digits = String(978123456700 + i);
    const sum = [...digits].reduce((n, x, i) => n + x * (i % 2 ? 3 : 1), 0);
    return { ...sample, isbn: digits + ((10 - (sum % 10)) % 10) };
  });
  await t.test(
    "mixed bulk, normalized duplicates, legacy responses, maximum and reverse-order races",
    async () => {
      const books = [
        sample,
        { ...sample, isbn: second },
        { ...sample, isbn: "978-4-00-000016-1" },
      ];
      const mixed = await http(201, bulk, "POST", {
        books,
        includeRecords: true,
      });
      assert.deepEqual(mixed.createdIsbns, [second]);
      assert.deepEqual(mixed.skippedIsbns, [isbn]);
      assert.equal(mixed.records.length, 2);
      assert.deepEqual(mixed.records[0], book);
      for (const includeRecords of [undefined, false])
        assert.deepEqual(
          await http(201, bulk, "POST", { books, includeRecords }),
          { createdIsbns: [], skippedIsbns: [isbn, second] },
        );
      await http(400, bulk, "POST", { books: [...batch, sample] });
      await http(400, bulk, "POST", {
        books: [batch[0], { ...sample, isbn: "123" }],
      });
      assert.deepEqual(await http(200, "/books?isbn=" + batch[0].isbn), []);
      const results = await Promise.all(
        [batch, [...batch].reverse()].map((books) =>
          http(201, bulk, "POST", { books, includeRecords: true }),
        ),
      );
      assert.deepEqual(
        results.map((r) => r.createdIsbns.length).sort(),
        [0, 30],
      );
      records = results[0].records;
      assert.deepEqual(
        records.map((b) => b.isbn),
        batch.map((b) => b.isbn),
      );
      assert.deepEqual(results[1].records.reverse(), records);
      assert.equal(new Set(records.map((b) => b.id)).size, 30);
      assert.ok(records.every((r) => r.readingRevision === 0));
    },
  );
  await t.test(
    "database failure after catalog insert rolls back entire batch",
    async () => {
      await pool.query(
        "alter table user_books add constraint injected_failure check(status <> 'ON_HOLD')",
      );
      try {
        const books = [
          { ...sample, isbn: "9780306406157" },
          { ...sample, isbn: "9780804429573", status: "ON_HOLD" },
        ];
        await http(500, bulk, "POST", { books, includeRecords: true });
        assert.equal(
          (
            await pool.query(
              "select count(*)::int n from books where isbn=any($1)",
              [books.map((b) => b.isbn)],
            )
          ).rows[0].n,
          0,
        );
      } finally {
        await pool.query(
          "alter table user_books drop constraint injected_failure",
        );
      }
    },
  );
  const design = { binding: "leather", color: "jade", motif: "moon" };
  const defaults = { binding: "cloth", color: "auto", motif: "auto" };
  const lists = "/reading-lists";
  let listPath;
  await t.test(
    "appearance gating, strict enums, resets, independent name and design edits",
    async () => {
      process.env.LIST_DESIGN_ENABLED = "false";
      assert.equal(
        (await http(403, lists, "POST", { title: "t", appearance: design }))
          .code,
        "LIST_DESIGN_REQUIRED",
      );
      process.env.LIST_DESIGN_ENABLED = "true";
      const list = await http(201, lists + compact, "POST", {
        title: "First",
        appearance: design,
      });
      assert.deepEqual(list, {
        id: list.id,
        title: "First",
        appearance: design,
        items: [],
      });
      listPath = lists + "/" + list.id;
      for (const appearance of [
        {},
        [],
        { ...design, color: "blue" },
        { ...design, url: "x" },
        { ...design, binding: "<b>" },
        { ...design, motif: "url(x)" },
      ])
        await http(400, listPath, "PATCH", { appearance });
      assert.deepEqual(
        (await http(200, listPath, "PATCH", { title: "Second" })).appearance,
        design,
      );
      const appearance = { ...design, binding: "stars" };
      const edited = await http(200, listPath + compact, "PATCH", {
        appearance,
      });
      assert.equal(edited.title, "Second");
      assert.deepEqual(edited.appearance, appearance);
      process.env.LIST_DESIGN_ENABLED = "false";
      assert.deepEqual(
        (await http(200, listPath, "PATCH", { title: "Third" })).appearance,
        appearance,
      );
      assert.deepEqual(
        (await http(200, listPath, "PATCH", { appearance: defaults }))
          .appearance,
        defaults,
      );
      assert.equal(
        (await http(200, listPath, "PATCH", { appearance: null })).appearance,
        null,
      );
      process.env.LIST_DESIGN_ENABLED = "true";
      await http(200, listPath, "PATCH", { appearance: design });
    },
  );
  await t.test(
    "list mutations, compact and full parity, retries and stale edits",
    async () => {
      const [a, b, c] = records.map((r) => r.id);
      const item = (id) => listPath + "/items/" + id + compact;
      await http(404, listPath, "GET", undefined, "other");
      await http(404, listPath, "PATCH", { title: "invalid" }, "other");
      await http(400, item(foreign.id), "PUT");
      await Promise.all([a, a, b].map((id) => http(200, item(id), "PUT")));
      const group = await http(200, listPath + compact);
      const full = await http(200, listPath);
      assert.equal(group.items.length, 2);
      assert.deepEqual(
        group.items,
        full.items.map(({ id, position }) => ({ id, position })),
      );
      assert.deepEqual(
        group,
        (await http(200, lists + compact)).find((g) => g.id === group.id),
      );
      const put = listPath + "/order" + compact;
      const before = ids(group),
        after = [...before].reverse();
      for (const bad of [
        order(before, [a, a]),
        order(before, [a]),
        order([a, a], after),
        order(before, [a, "bad"]),
        order(before, [a, foreign.id]),
      ])
        await http(400, put, "PUT", bad);
      await http(404, put, "PUT", order(before, after), "other");
      for (let n = 0; n < 2; n++)
        assert.deepEqual(
          ids(await http(200, put, "PUT", order(before, after))),
          after,
        );
      await http(409, put, "PUT", order(before, [a, c]));
      assert.deepEqual(ids(await http(200, listPath)), after);
      const changes = await Promise.all(
        [
          [a, c],
          [b, c],
        ].map((next) => request(put, "PUT", order(after, next))),
      );
      assert.deepEqual(changes.map((r) => r.status).sort(), [200, 409]);
      assert.deepEqual((await http(200, item(c), "DELETE")).appearance, design);
      assert.deepEqual(
        (await http(200, lists)).find((g) => g.id === group.id).appearance,
        design,
      );
      await http(404, listPath, "DELETE", undefined, "other");
      assert.equal(await http(200, listPath + compact, "DELETE"), null);
    },
  );
  await t.test(
    "full ten atomic replacement, ownership, conflict, retries and last removal",
    async () => {
      const path = "/collections",
        items = path + "/items";
      const add = (id, status = 201) =>
        http(status, items + compact, "POST", { userBookId: id });
      await add(foreign.id, 400);
      const [base] = await http(200, path + compact);
      for (const row of records.slice(0, 9)) await add(row.id);
      await add(records[0].id, 409);
      await add(records[9].id, 409);
      const [group] = await http(200, path + compact);
      assert.deepEqual(Object.keys(group).sort(), ["id", "items"]);
      assert.deepEqual(
        group.items,
        (await http(200, path))[0].items.map(({ id, position }) => ({
          id,
          position,
        })),
      );
      const before = ids(group);
      assert.equal(before.length, 10);
      const next = [book.id, ...before.slice(1)].reverse();
      const put = path + "/" + base.id + "/order" + compact;
      const body = order(before, next);
      await http(404, put, "PUT", body, "other");
      await http(400, put, "PUT", order([], []));
      await http(
        400,
        put,
        "PUT",
        order(before, [foreign.id, ...before.slice(1)]),
      );
      await http(400, put, "PUT", order(before, Array(10).fill(book.id)));
      for (let n = 0; n < 2; n++)
        assert.deepEqual(ids(await http(200, put, "PUT", body)), next);
      await http(409, put, "PUT", order(before, before));
      assert.deepEqual(ids((await http(200, path))[0]), next);
      for (const [i, id] of next.entries()) {
        const res = await http(200, items + "/" + id + compact, "DELETE");
        if (i === 9) assert.equal(res, null);
        else assert.deepEqual(ids(res), next.slice(i + 1));
      }
      assert.deepEqual(await http(200, path + compact), []);
      assert.deepEqual(await http(200, "/books/" + book.id), book);
    },
  );
}
