import assert from "node:assert/strict";
import { earnedStamps, backfillStamps } from "../src/services/readingStamps.ts";

const done = { status: "COMPLETED" };
const include = "?include=stamps";
const shelf = "/books" + include + "&sync=1";
const codes = (stamps) => stamps.map((s) => s.code);
const find = (stamps, code) => stamps.find((s) => s.code === code);
const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(
    new Date(),
  );
const manual = "/books/manual" + include;
const catalog = { ...done, title: "Sample", author: "", isbn: "9784000000161" };

export async function phaseF(t, request, pool, db) {
  const as =
    (name) =>
    async (path, method = "GET", body, status = 200) => {
      const r = await request(path, method, body, "test-" + name);
      assert.equal(
        r.status,
        status,
        method + " " + path + " status " + r.status,
      );
      return r.data;
    };
  const toBooks = (months) =>
    months.map((month, i) => ({
      id: String(i),
      month,
      hasNote: true,
      rating: 5,
    }));
  await t.test(
    "54 individual levels, immediately below and at each threshold",
    () => {
      const rules = {
        "finished.1": [1, 3, 5],
        "finished.10": [10, 15, 20],
        "finished.30": [30, 35, 40],
        "finished.50": [50, 65, 80],
        "finished.100": [100, 125, 150],
        "finished.200": [200, 300, 500],
        "note.1": [1, 2, 3],
        "note.5": [5, 10, 15],
        "note.20": [20, 50, 100],
        "rating.1": [1, 30, 100],
        "rating.five": [1, 10, 30],
        "record.complete": [1, 15, 50],
        "season.spring": [1, 10, 30],
        "season.summer": [1, 10, 30],
        "season.autumn": [1, 10, 30],
        "season.winter": [1, 10, 30],
        "season.all": [1, 5, 15],
        "month.all": [1, 3, 5],
      };
      const cycles = {
        "season.spring": [3, 4, 5],
        "season.summer": [6, 7, 8],
        "season.autumn": [9, 10, 11],
        "season.winter": [12, 1, 2],
      };
      const all = new Set();
      for (const [base, thresholds] of Object.entries(rules)) {
        thresholds.forEach((threshold, i) => {
          const code = base + (i ? ".star" + (i + 1) : "");
          const months =
            base === "month.all"
              ? Array.from({ length: 12 }, (_, i) => i + 1)
              : base === "season.all"
                ? [3, 6, 9, 12]
                : null;
          const rows = toBooks(
            Array.from(
              { length: threshold },
              (_, j) => months ?? [cycles[base]?.[j % 3] ?? 5],
            ).flat(),
          );
          assert.equal(
            find(earnedStamps(rows.slice(0, -1), null), code),
            undefined,
            code,
          );
          const earned = find(earnedStamps(rows, [rows.at(-1).id]), code);
          assert.equal(earned.userBookId, rows.at(-1).id);
          assert.equal(earned.finishedCount, rows.length);
          all.add(code);
        });
      }
      assert.equal(all.size, 54);
      assert.deepEqual(
        new Set(
          codes(
            earnedStamps(
              toBooks(Array.from({ length: 500 }, (_, i) => (i % 12) + 1)),
              null,
            ),
          ),
        ),
        all,
      );
      for (const [code, months] of Object.entries(cycles))
        for (const month of months) {
          assert.ok(find(earnedStamps(toBooks([month]), null), code));
        }
      const split = [
        { month: 2, rating: 0, hasNote: true },
        { month: 2, rating: 5, hasNote: false },
        { month: null, rating: 5, hasNote: true },
      ];
      assert.ok(!find(earnedStamps(split, null), "record.complete"));
    },
  );

  await t.test(
    "English title fallback after nonzero but unusable upstream hits",
    async (sub) => {
      let count = 0;
      sub.mock.method(globalThis, "fetch", async (url) => {
        count++;
        const fallback = new URL(url).pathname.includes("BooksTotal");
        const Items = fallback
          ? [{ ...catalog, title: "Harry Potter" }]
          : [
              { ...catalog, title: "unrelated" },
              { ...catalog, title: "Harry", isbn: "1920000000000" },
            ];
        return Response.json({ Items, count: Items.length, pageCount: 1 });
      });
      for (const text of ["Harry", "Ｈarry Potter"]) {
        const result = await request(
          "/books/search?field=title&keyword=" + encodeURIComponent(text),
        );
        assert.equal(result.status, 200);
        assert.deepEqual(
          result.data.items.map((b) => b.isbn),
          [catalog.isbn],
        );
      }
      assert.equal(count, 4);
    },
  );

  await t.test(
    "manual, updates, stale conflicts, deletion, retries, privacy and previous POST",
    async () => {
      const api = as("life");
      assert.deepEqual(await api(shelf), { books: [], stamps: [] });
      const body = {
        title: "Manual",
        review: " \n\t　",
        ...done,
        stamps: [{ code: "study.v2.fake" }],
      };
      const first = await api(manual, "PUT", body, 201);
      const { book } = first;
      assert.equal(first.created, true);
      assert.deepEqual(book.stamps, [
        {
          code: "finished.1",
          finishedCount: 1,
          userBookId: book.id,
          earnedOn: today(),
        },
      ]);
      assert.deepEqual(await api(manual, "PUT", { ...body, rating: 5 }), {
        ...first,
        created: false,
      });
      const url = "/books/" + book.id;
      const patch = async (expectedRevision, fields, status) =>
        api(url + include, "PATCH", { expectedRevision, ...fields }, status);
      const noted = await patch(0, { review: "x" });
      assert.deepEqual(codes(noted.stamps), ["finished.1", "note.1"]);
      const rated = await patch(1, { rating: 5 });
      assert.deepEqual(codes(rated.stamps), [
        "finished.1",
        "note.1",
        "rating.1",
        "rating.five",
      ]);
      const conflict = await patch(1, { completedAt: "2000-03-01" }, 409);
      assert.equal(conflict.current.readingRevision, 2);
      assert.ok(!("stamps" in conflict.current));
      assert.deepEqual(conflict.stamps, rated.stamps);
      const full = await patch(2, { completedAt: "2000-03-01" });
      assert.ok(find(full.stamps, "record.complete"));
      assert.ok(find(full.stamps, "season.spring"));
      assert.ok(
        full.stamps.every(
          (s) => s.earnedOn === today() && s.userBookId === book.id,
        ),
      );
      const web = await api(url, "PATCH", {
        expectedRevision: 3,
        completedAt: "1990-12-01",
      });
      assert.ok(!("stamps" in web));
      const restored = await api(shelf);
      assert.ok(find(restored.stamps, "season.winter"));
      assert.deepEqual(restored.books, [web]);
      assert.deepEqual(await api(url), web);
      assert.deepEqual(await api("/books"), [web]);
      assert.deepEqual(
        (
          await patch(4, {
            status: "READING",
            rating: null,
            review: null,
            completedAt: null,
          })
        ).stamps,
        restored.stamps,
      );
      assert.deepEqual((await patch(5, done)).stamps, restored.stamps);
      assert.deepEqual(await as("stranger")(shelf), { books: [], stamps: [] });
      await as("stranger")(url + include, "PATCH", done, 404);
      await api(url, "DELETE");
      const after = restored.stamps.map((s) => ({ ...s, userBookId: null }));
      assert.deepEqual(await api(shelf), { books: [], stamps: after });
      const legacy = await api(manual, "POST", body, 201);
      assert.notEqual(legacy.id, book.id);
      assert.deepEqual(legacy.stamps, after);
    },
  );

  await t.test(
    "catalog and bulk origin order, multiple seasons, full history and ISBN filter",
    async () => {
      const api = as("bulk");
      const created = await api("/books" + include, "POST", catalog, 201);
      assert.deepEqual(codes(created.stamps), ["finished.1"]);
      await api("/books" + include, "POST", catalog, 409);
      const books = [
        catalog,
        ...Array.from({ length: 12 }, (_, i) => {
          const n = String(978123456722 - i);
          const check =
            (10 -
              ([...n].reduce((v, d, j) => v + Number(d) * (j % 2 ? 3 : 1), 0) %
                10)) %
            10;
          return {
            ...catalog,
            isbn: n + check,
            completedAt:
              1990 + i + "-" + String(i + 1).padStart(2, "0") + "-01",
            rating: 5,
            review: "x",
          };
        }),
      ];
      const result = await api(
        "/books/bulk" + include,
        "POST",
        { books, includeRecords: true },
        201,
      );
      assert.equal(result.records.length, 13);
      assert.deepEqual(result.skippedIsbns, [catalog.isbn]);
      assert.equal(find(result.stamps, "finished.1").userBookId, created.id);
      for (const [code, pos] of [
        ["note.1", 1],
        ["finished.1.star2", 2],
        ["finished.1.star3", 4],
        ["season.all", 9],
        ["finished.10", 9],
        ["month.all", 12],
      ]) {
        const stamp = find(result.stamps, code);
        assert.equal(stamp.userBookId, result.records[pos].id);
        assert.equal(stamp.finishedCount, pos + 1);
      }
      assert.ok(result.records.every((b) => !("stamps" in b)));
      assert.deepEqual(
        (await api("/books/bulk" + include, "POST", { books }, 201)).stamps,
        result.stamps,
      );
      const subset = await api(
        "/books?isbn=" + catalog.isbn + "&include=stamps",
      );
      assert.deepEqual(subset.books, [result.records[0]]);
      assert.deepEqual(subset.stamps, result.stamps);
      assert.deepEqual(await api("/books?isbn=9780306406157&include=stamps"), {
        books: [],
        stamps: result.stamps,
      });
    },
  );

  await t.test(
    "simultaneous completions and replay preserve the first origin",
    async () => {
      const api = as("race");
      const before = await api(manual, "PUT", { title: "one", ...done }, 201);
      await Promise.all(
        ["two", "three"].map((title) => api(manual, "PUT", { title }, 201)),
      );
      const urls = (await api("/books"))
        .filter((b) => b.status !== "COMPLETED")
        .map((b) => "/books/" + b.id + include);
      const results = await Promise.all(
        urls.map((url) =>
          api(url, "PATCH", { expectedRevision: 0, ...done, review: "x" }),
        ),
      );
      const { stamps } = await api(shelf);
      assert.deepEqual(find(stamps, "finished.1"), before.book.stamps[0]);
      assert.equal(stamps.length, 4);
      assert.equal(new Set(codes(stamps)).size, 4);
      assert.equal(
        find(stamps, "finished.1.star2").userBookId,
        results.find((r) => r.stamps.length === 4).id,
      );
      assert.deepEqual(
        (await api(urls[0], "PATCH", { expectedRevision: 0, ...done }, 409))
          .stamps,
        stamps,
      );
    },
  );

  await t.test(
    "stamp insert failure rolls back reading and bulk registration",
    async () => {
      const api = as("rollback");
      const { book } = await api(manual, "PUT", { title: "initial" }, 201);
      await pool.query(
        "alter table reading_stamps add constraint test_rollback check(code <> 'finished.1') not valid",
      );
      try {
        await api(
          "/books/" + book.id + include,
          "PATCH",
          { expectedRevision: 0, ...done },
          500,
        );
        await api("/books/bulk" + include, "POST", { books: [catalog] }, 500);
        const { stamps, ...record } = book;
        assert.deepEqual(await api(shelf), { books: [record], stamps: [] });
      } finally {
        await pool.query(
          "alter table reading_stamps drop constraint test_rollback",
        );
      }
    },
  );
  const seed = async (name, n) => {
    const api = as(name);
    await api(shelf);
    await pool.query(
      `with inserted as (
 insert into books(isbn,title,author)
 select gen_random_uuid()::text,'fixture','' from generate_series(1,$1) returning id)
 insert into user_books(user_id,book_id,status,rating,review,completed_at)
 select u.id,b.id,'COMPLETED',5,'x',date '2000-01-01'+(row_number() over ()::int%12)*interval '1 month'
 from inserted b cross join users u where u.cognito_sub=$2`,
      [n, "test-" + name],
    );
    return api;
  };
  await t.test(
    "repeatable historical import with null origins and account cascade",
    async () => {
      const api = await seed("history", 15);
      const before = await api("/books");
      assert.ok((await db.transaction(backfillStamps)) > 0);
      const { stamps, books } = await api(shelf);
      assert.deepEqual(books, before);
      assert.deepEqual(
        codes(stamps).filter((c) => c.startsWith("finished.")),
        [
          "finished.1",
          "finished.1.star2",
          "finished.1.star3",
          "finished.10",
          "finished.10.star2",
        ],
      );
      assert.ok(
        stamps.every(
          (s) =>
            s.earnedOn === null &&
            s.userBookId === null &&
            (s.code.startsWith("finished.") || s.finishedCount === 15),
        ),
      );
      assert.ok(find(stamps, "month.all"));
      assert.equal(await db.transaction(backfillStamps), 0);
      assert.deepEqual((await api(shelf)).stamps, stamps);
      const {
        rows: [{ id }],
      } = await pool.query(
        "select id from users where cognito_sub='test-history'",
      );
      await pool.query("delete from user_books where user_id=$1", [id]);
      await pool.query("delete from users where id=$1", [id]);
      assert.equal(
        (
          await pool.query("select 1 from reading_stamps where user_id=$1", [
            id,
          ])
        ).rowCount,
        0,
      );
    },
  );
  await t.test(
    "100 and 500 book shelves, full read, read with history, single edit",
    async (sub) => {
      for (const n of [100, 500]) {
        const api = await seed("size" + n, n);
        await db.transaction(backfillStamps);
        const { books, stamps } = await api(shelf);
        assert.equal(books.length, n);
        if (n === 500) assert.equal(stamps.length, 54);
        const timings = [];
        for (const action of [
          () => api("/books"),
          () => api(shelf),
          () => api("/books/" + books[0].id + include, "PATCH", { rating: 4 }),
        ]) {
          const ms = [];
          for (let i = 0; i < 3; i++) {
            const start = performance.now();
            await action();
            ms.push(performance.now() - start);
          }
          timings.push(ms.sort((a, b) => a - b)[1].toFixed(1));
        }
        sub.diagnostic(
          n + " books local ms median plain/stamps/edit " + timings.join("/"),
        );
      }
    },
  );
}
