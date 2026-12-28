import assert from "node:assert/strict";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { PgDialect } from "drizzle-orm/pg-core";
import { drizzle, PgliteSession } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { checkReleaseSchema } from "../scripts/checkReleaseSchema.js";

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
  for (const count of [21, 26]) {
    await new PgDialect().migrate(files.slice(0, count), session, config);
    await assert.rejects(check(), /Migration count mismatch/);
  }
  await migrate(drizzle(client), config);
  await client.exec("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
  await check();
  await client.exec("ROLLBACK");
  for (const [statement, reason] of [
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
