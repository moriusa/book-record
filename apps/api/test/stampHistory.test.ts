import assert from "node:assert/strict";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { PgDialect } from "drizzle-orm/pg-core";
import { drizzle, PgliteSession } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { apiMemory } from "../src/services/stampMemory.js";
import { awardStamps, stampsFor } from "../src/services/readingStamps.js";
import type { Seal } from "../src/services/albumRules.js";
import type { SealMemoryV2 } from "../src/db/schema.js";

test("memory v2 translates stored facts without changing ID order or exposing storage fields", () => {
  const ids = ["11111111-1111-4111-8111-111111111111", "00000000-0000-4000-8000-000000000000"];
  const cases: [Seal, Partial<SealMemoryV2>, string?][] = [
    ["waiting", { intervalDays: 213 }, "213"],
    ["reunion", { intervalDays: 180 }, "180"],
    ["window", { keyword: "星" }, "星"],
    ["pair", { keywordPair: ["朝", "夜"] }, "朝と夜"],
    ["spines", { initial: "日" }, "日"],
    ["neighbors", { registeredOn: "2024-02-29" }, "2024-02-29"],
    ["calendar", { completedOn: "2024-02-29" }, "2024-02-29"],
    ["echo", { completionDates: ["2025-02-01", "2024-02-01"] }, "2025-02-01/2024-02-01"],
    ["nextMonth", { registeredMonth: "2023-12", completedMonth: "2024-01" }, "2023-12/2024-01"],
    ["triangle", { completedMonth: "2024-01" }, "2024-01"],
    ["newYear", { newYear: 2024 }, "2024"],
    ["crossing", { listIds: ids }, ids.join("/")],
    ["letters", {}],
    ["detour", {}],
    ["overtake", {}],
    ["card", {}],
    ["seasons", {}],
    ["journey", { listIds: [ids[0]], completedOn: "2024-02-01" }, "2024-02-01"],
  ];
  const valid = { version: 2, userBookIds: ids };
  for (const [kind, data, fact] of cases)
    assert.deepEqual(apiMemory(kind, { ...valid, ...data }), {
      ids,
      ...(fact && { fact }),
      ...(kind === "journey" && { listId: ids[0] }),
    });
  for (const bad of [
    null,
    { ids, fact: "213" },
    { ...valid, version: 3 },
    { ...valid, intervalDays: "3" },
    { ...valid, userBookIds: ["bogus"], intervalDays: 213 },
  ])
    assert.equal(apiMemory("waiting", bad), undefined);
  assert.equal(apiMemory("pair", { ...valid, keywordPair: ["unexpected", "text"] }), undefined);
  assert.equal(apiMemory("calendar", { ...valid, completedOn: "2024-02-31" }), undefined);
  assert.equal(apiMemory("crossing", { ...valid, listIds: [null, "x"] }), undefined);
});

test("0027 through 0029 preserves all old columns by primary key, dates, memories and first timestamps", async (t) => {
  const client = new PGlite();
  t.after(() => client.close());
  const db = drizzle(client);
  const config = { migrationsFolder: "./drizzle" };
  const dialect = new PgDialect();
  const session = new PgliteSession<Record<string, never>, Record<string, never>>(
    client,
    dialect,
    undefined,
  );
  await dialect.migrate(readMigrationFiles(config).slice(0, 28), session, config);
  await client.exec(`
    set time zone 'America/Los_Angeles';
    insert into users (cognito_sub) values ('a'),('b');
    insert into study_subscriptions(user_id,environment,original_transaction_id,bundle_id)
      select id,'Sandbox',case when cognito_sub='a' then '11' else '22' end,
        case when cognito_sub='a' then 'jp.tsumihon.ios' end from users;
    insert into books (isbn,title,author) values ('fixture-a','A','X'),('fixture-b','B','Y');
    insert into user_books (user_id,book_id,status,reading_revision,is_favorite,rating)
      select u.id,b.id,'COMPLETED',8,true,4 from users u cross join books b;
    insert into reading_lists(user_id,title,seal_completion)
      select u.id,'L',jsonb_build_object('ids',jsonb_agg(b.id order by b.id desc),'day','2023-10-31')
      from users u join user_books b on b.user_id=u.id group by u.id;
    insert into reading_stamps(user_id,code,earned_on,user_book_id,finished_count,memory)
      select l.user_id,c,case when c!='retired' then date '2020-02-29' end,
        (l.seal_completion->'ids'->>0)::uuid,2,
        case when c like 'study%' then jsonb_build_object('ids',l.seal_completion->'ids','fact','94','listId',l.id) end
      from reading_lists l cross join unnest(array['retired','study.v2.waiting','finished.10','finished.10.star2']) c;
  `);
  const snapshot = async () =>
    (
      await client.query(`
    select user_id,code,to_jsonb(s)-'earned_at' as original from reading_stamps s order by user_id,code
  `)
    ).rows;
  const related = async () =>
    (
      await client.query(`
    select (select jsonb_agg(u order by id) from users u) readers,
           (select jsonb_agg(b order by id) from books b) books,
           (select jsonb_agg(s order by id) from user_books s) shelf,
           (select jsonb_agg(l order by id) from reading_lists l) lists,
           (select jsonb_agg(p order by environment,original_transaction_id) from study_subscriptions p) links
  `)
    ).rows;
  const before = await snapshot(),
    originalRelated = await related();
  assert.equal(before.length, 8);
  await dialect.migrate(readMigrationFiles(config).slice(0, 29), session, config);
  assert.deepEqual(await snapshot(), before);
  assert.deepEqual(await related(), originalRelated);
  const query = async (sql: string) => (await client.query<Record<string, unknown>>(sql)).rows;
  assert.deepEqual(await query("select 1 from reading_stamps where earned_at is not null"), []);
  assert.deepEqual(await query("select 1 from study_anniversaries"), []);
  const tracking = await query("select started_at::text from stamp_tracking");
  assert.equal(tracking.length, 1);

  const [a, b] = (
    await client.query<{ user_id: string; id: string; ids: string[] }>(
      "select user_id,id,seal_completion->'ids' ids from reading_lists order by user_id",
    )
  ).rows;
  const add = (code: string, at: string | null, on: string | null, memory: unknown) =>
    client.query(
      "insert into reading_stamps(user_id,code,earned_at,earned_on,memory,finished_count) values($1,$2,$3,$4,$5,2)",
      [a.user_id, code, at, on, JSON.stringify(memory)],
    );
  const base = { version: 2, userBookIds: [a.ids[1], b.ids[0], a.ids[0]] };
  await add("study.v2.waiting.star2", "2024-02-29T14:59:59Z", "2000-01-01", {
    ...base,
    intervalDays: 213,
  });
  await add("study.v2.journey", "2024-02-29T15:00:00Z", null, {
    ...base,
    listIds: [a.id],
    completedOn: "2024-01-30",
  });
  await add("study.v3.crossing", null, null, { ...base, listIds: [a.id, b.id] });
  await add("future", null, null, { version: 9, userBookIds: b.ids });
  await add("study.v3.pair", null, null, { version: 9, userBookIds: b.ids });
  const read = async () =>
    Object.fromEntries(
      (await db.transaction((tx) => stampsFor(tx, a.user_id))).map((s) => [
        s.code,
        JSON.parse(JSON.stringify(s)),
      ]),
    );
  await client.exec(`
    insert into study_anniversaries select id,'Sandbox','jp.tsumihon.ios.dev',1,now() from users;
    insert into reading_list_items select l.id,b.id,row_number() over(partition by l.id order by b.id)
      from reading_lists l join user_books b on b.user_id=l.user_id;
  `);
  const allRows = () =>
    query(`
    select (select jsonb_agg(s order by user_id,code) from reading_stamps s) snapshots,
           (select jsonb_agg(a order by user_id) from study_anniversaries a) anniversaries,
           (select jsonb_agg(t) from stamp_tracking t) tracking,
           (select jsonb_agg(i order by list_id,position) from reading_list_items i) items`);
  const v28 = await allRows();
  assert.deepEqual(await query("select 1 from pg_proc where proname='prior_impression'"), []);
  await migrate(db, config);
  await migrate(db, config);
  assert.deepEqual(await allRows(), v28);
  assert.deepEqual(await query("select started_at::text from stamp_tracking"), tracking);
  assert.deepEqual(await related(), originalRelated);
  const live = () => db.transaction((tx) => awardStamps(tx, a.user_id, a.ids));
  assert.equal(await live(), 3);
  const first = await query(
    "select earned_at::text from reading_stamps where code='finished.1' and earned_on is null and earned_at is not null",
  );
  assert.equal(first.length, 1);
  assert.equal(await live(), 0);
  await db.transaction((tx) => awardStamps(tx, b.user_id, null));
  assert.equal(
    (
      await query(
        "select 1 from reading_stamps where code='finished.1' and earned_on is null and earned_at is null",
      )
    ).length,
    1,
  );
  const result = await read();
  await client.exec("set time zone 'Asia/Tokyo'");
  assert.deepEqual(await read(), result);
  await client.exec("set time zone 'America/Los_Angeles'");
  assert.equal(result.retired, undefined);
  assert.equal(result.future, undefined);
  assert.equal(result["study.v3.pair"].memory, undefined);
  assert.equal(result["finished.10.star2"], undefined);
  assert.equal(result["v2.finished.10.star2"], undefined);
  assert.equal(result["study.v2.waiting"].earnedOn, null);
  assert.equal(result["study.v2.waiting"].memory, undefined);
  assert.equal(result["study.v2.waiting.star2"].earnedOn, "2024-02-29");
  assert.deepEqual(result["study.v2.waiting.star2"].memory, {
    ids: [...a.ids].reverse(),
    fact: "213",
  });
  assert.equal(result["study.v2.journey"].earnedOn, "2024-03-01");
  assert.deepEqual(result["study.v2.journey"].memory, {
    ids: [...a.ids].reverse(),
    listId: a.id,
    fact: "2024-01-30",
  });
  assert.equal(result["study.v3.crossing"].memory.fact, undefined);
  assert.ok(Object.values(result).every((s) => !("earnedAt" in s)));
  await client.query("delete from reading_lists where id=$1", [a.id]);
  await client.query("delete from user_books where id=$1", [a.ids[0]]);
  const after = await read();
  assert.deepEqual(after["study.v2.journey"].memory, { ids: [a.ids[1]], fact: "2024-01-30" });
  assert.equal(after["finished.1"].userBookId, null);
  assert.deepEqual(
    await query(
      "select earned_at::text from reading_stamps where code='finished.1' and earned_at is not null",
    ),
    first,
  );
  assert.deepEqual(
    (
      await query(
        "select memory->'userBookIds' as ids from reading_stamps where code='study.v2.journey'",
      )
    )[0].ids,
    base.userBookIds,
  );
});
