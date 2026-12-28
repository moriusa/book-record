import assert from "node:assert/strict";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { PgDialect } from "drizzle-orm/pg-core";
import { drizzle, PgliteSession } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { backfillStamps } from "../src/services/readingStamps.js";
import { createBookService } from "../src/services/book.js";

// Synthetic fixtures only. Never use DATABASE_URL or a copy of a real shelf.
test("0020 Web data survives upgrade, interrupted backfill and retry", async (t) => {
  const client = new PGlite();
  t.after(() => client.close());
  const db = drizzle(client);
  const config = { migrationsFolder: "./drizzle" };
  const dialect = new PgDialect();
  const session = new PgliteSession<Record<string, never>, Record<string, never>>(
    client, dialect, undefined,
  );
  const files = readMigrationFiles(config);
  await dialect.migrate(files.slice(0, 21), session, config);
  const rowCount = async (table: string) =>
    (await client.query<{ n: number }>("select count(*)::int n from " + table)).rows[0].n;
  assert.equal(await rowCount("drizzle.__drizzle_migrations"), 21);
  await client.exec(`
    insert into users (cognito_sub) select 'fixture-' || i from generate_series(1,12) i;
    insert into books (isbn,title,author)
      select 'fixture-' || i, 'Title ' || i, 'Author' from generate_series(1,380) i;
    insert into user_books (user_id,book_id,status,rating,review,completed_at,is_favorite)
      select u.id,b.id,case when i<=338 then 'COMPLETED' else 'READING' end,
             case when i<=338 then 5 end, case when i<=338 then 'test' end,
             case when i<=338 then date '2025-01-01' + i end, i%2=0
        from generate_series(1,380) i
        join books b on b.isbn='fixture-' || i
        join users u on u.cognito_sub='fixture-' || (1+(i%7));
    insert into reading_lists (user_id,title)
      select id, 'list-' || i from users cross join generate_series(1,4) i
       where cognito_sub='fixture-1';
    insert into reading_list_items (list_id,user_book_id,position)
      select l.id,ub.id,row_number() over(order by ub.id)
        from reading_lists l join user_books ub on ub.user_id=l.user_id
       where l.title='list-1' order by ub.id limit 31;
    insert into book_collections (user_id)
      select id from users where cognito_sub in ('fixture-1','fixture-2','fixture-3');
    insert into book_collection_items (collection_id,user_book_id,position)
      select col.id,ub.id,row_number() over(partition by col.id order by ub.id)
        from book_collections col cross join lateral
          (select id from user_books where user_id=col.user_id order by id limit 6) ub;
  `);
  const snapshot = async () => (await client.query(`
    select
      (select jsonb_agg(u order by id) from users u) as readers,
      (select jsonb_agg(b order by id) from books b) as catalog,
      (select jsonb_agg(to_jsonb(ub)-'reading_revision' order by id) from user_books ub) as shelf,
      (select jsonb_agg(to_jsonb(l)-'appearance'-'seal_completion' order by id) from reading_lists l) as lists,
      (select jsonb_agg(i order by list_id,position) from reading_list_items i) as entries,
      (select jsonb_agg(c order by id) from book_collections c) as collections,
      (select jsonb_agg(p order by collection_id,position) from book_collection_items p) as picks
  `)).rows;
  const original = await snapshot();
  await migrate(db, config);
  assert.equal(await rowCount("drizzle.__drizzle_migrations"), files.length);
  assert.equal(await rowCount("user_books where reading_revision=0"), 380);
  assert.equal(await rowCount("reading_lists where appearance is null and seal_completion is null"), 4);
  assert.equal(await rowCount("reading_list_items"), 31);
  assert.equal(await rowCount("book_collection_items"), 18);
  assert.equal(await rowCount("study_subscriptions"), 0);
  await assert.rejects(db.transaction(async (tx) => {
    assert.ok((await backfillStamps(tx)) > 0);
    throw new Error("interrupt rehearsal");
  }), /interrupt rehearsal/);
  assert.equal(await rowCount("reading_stamps"), 0);
  const inserted = await db.transaction(backfillStamps);
  assert.ok(inserted > 0);
  assert.equal(await rowCount("reading_stamps where code='finished.1'"), 7);
  assert.equal(await rowCount("reading_stamps where earned_on is not null or user_book_id is not null or code like 'study.%'"), 0);
  await migrate(db, config);
  assert.equal(await db.transaction(backfillStamps), 0);
  assert.equal(await rowCount("reading_stamps"), inserted);
  assert.equal(await rowCount("user_books where reading_revision=0"), 380);
  assert.deepEqual(await snapshot(), original);
  const reader = (await client.query<{ id: string }>(
    "select id from users where cognito_sub='fixture-1'",
  )).rows[0];
  const books = createBookService(db);
  const legacy = await books.shelf(reader.id, undefined, false);
  const synced = await books.shelf(reader.id, undefined, true);
  assert.ok(Array.isArray(legacy) && !Array.isArray(synced));
  assert.deepEqual(synced.books, legacy);
  assert.ok(synced.stamps.length);
});
