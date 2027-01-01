import assert from "node:assert/strict";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { PgDialect } from "drizzle-orm/pg-core";
import { drizzle, PgliteSession } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { checkProductionSubscriptions, checkReleaseSchema } from "../scripts/checkReleaseSchema.js";

test("release requires the full migration history and the actual API columns", async (t) => {
  const client = new PGlite();
  t.after(() => client.close());
  const check = () => checkReleaseSchema((sql) => client.query(sql));
  const config = { migrationsFolder: "./drizzle" };
  const files = readMigrationFiles(config);
  const session = new PgliteSession<
    Record<string, never>,
    Record<string, never>
  >(client, new PgDialect(), undefined);
  for (const count of [21, 26, 27]) {
    await new PgDialect().migrate(files.slice(0, count), session, config);
    await assert.rejects(check(), /Migration count mismatch/);
  }
  const query = (sql: string) => client.query<Record<string, unknown>>(sql);
  await checkReleaseSchema(query, "before-0027");
  await checkProductionSubscriptions(query, true);
  await client.exec("BEGIN; ALTER TABLE study_subscriptions ADD COLUMN bundle_id text");
  await assert.rejects(checkReleaseSchema(query, "before-0027"), /Unjournaled/);
  await client.exec("ROLLBACK");
  await new PgDialect().migrate(files.slice(0, 28), session, config);
  await checkReleaseSchema(query, "before-0028");
  await client.exec("BEGIN; ALTER TABLE reading_stamps ADD COLUMN earned_at timestamptz");
  await assert.rejects(checkReleaseSchema(query, "before-0028"), /Unjournaled/);
  await client.exec("ROLLBACK");
  await new PgDialect().migrate(files.slice(0, 29), session, config);
  await checkReleaseSchema(query, "before-0029");
  await migrate(drizzle(client), config);
  await client.exec("BEGIN; DELETE FROM stamp_tracking");
  await check();
  await client.exec("ROLLBACK");
  await client.exec("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
  await check();
  await checkProductionSubscriptions(query, false);
  await assert.rejects(checkReleaseSchema(query, "before-0027"), /Migration count mismatch/);
  await client.exec("ROLLBACK");
  for (const [statement, reason] of [
    ["ALTER TABLE reading_stamps ALTER COLUMN earned_at SET DEFAULT now()", /Stamp default/],
    ["CREATE FUNCTION prior_impression(text) RETURNS boolean LANGUAGE sql AS 'SELECT false'", /Unmanaged album/],
    ["DROP INDEX reading_list_items_book_list_idx", /selection index/],
    ["ALTER TABLE study_anniversaries DROP CONSTRAINT study_anniversaries_user_id_users_id_fk", /Anniversary ownership/],
    [
      "ALTER TABLE study_subscriptions DROP COLUMN bundle_id",
      /study_subscriptions.bundle_id/,
    ],
    [
      "ALTER TABLE study_subscriptions DROP CONSTRAINT study_subscriptions_environment_original_transaction_id_pk",
      /ownership constraints/,
    ],
    [
      "ALTER TABLE study_subscriptions DROP CONSTRAINT study_subscriptions_user_id_users_id_fk",
      /ownership constraints/,
    ],
    [
      "UPDATE drizzle.__drizzle_migrations SET hash = 'changed' WHERE id = 2",
      /history mismatch/,
    ],
    [
      "ALTER TABLE user_books DROP COLUMN reading_revision",
      /user_books.reading_revision/,
    ],
    [
      "ALTER TABLE reading_lists DROP COLUMN seal_completion",
      /reading_lists.seal_completion/,
    ],
    [
      "ALTER TABLE reading_lists ALTER COLUMN appearance TYPE text",
      /reading_lists.appearance/,
    ],
  ] as const) {
    await client.exec("BEGIN");
    await client.exec(statement);
    await assert.rejects(check(), reason);
    await client.exec("ROLLBACK");
  }
});

test("production preflight rejects Sandbox links and the Debug bundle", async (t) => {
  const client = new PGlite();
  t.after(() => client.close());
  const check = (before: boolean) => checkProductionSubscriptions((sql) => client.query(sql), before);
  await client.exec("CREATE TABLE study_subscriptions (environment text NOT NULL)");
  await client.exec("INSERT INTO study_subscriptions VALUES ('Sandbox')");
  await assert.rejects(check(true), /Unexpected subscription/);
  await client.exec("ALTER TABLE study_subscriptions ADD COLUMN bundle_id text");
  await assert.rejects(check(false), /Unexpected subscription/);
  await client.exec("UPDATE study_subscriptions SET environment = 'Production'");
  await check(false);
  await client.exec("UPDATE study_subscriptions SET bundle_id = 'jp.tsumihon.ios.dev'");
  await assert.rejects(check(false), /Unexpected subscription/);
  await client.exec("UPDATE study_subscriptions SET bundle_id = 'jp.tsumihon.ios'");
  await check(false);
});
