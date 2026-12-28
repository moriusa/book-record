import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { getTableColumns, getTableName } from "drizzle-orm";
import { readMigrationFiles } from "drizzle-orm/migrator";
import pg from "pg";
import * as schema from "../src/db/schema.js";

type Query = (sql: string) => Promise<{ rows: Record<string, unknown>[] }>;

class SchemaMismatch extends Error {}

// This runs once before release, never on the Lambda request path.
export async function checkReleaseSchema(
  query: Query,
  stage: "current" | "before-0027" = "current",
) {
  const files = readMigrationFiles({
    migrationsFolder: fileURLToPath(new URL("../drizzle/", import.meta.url)),
  });
  const before = stage === "before-0027";
  if (files.length < 28 || (before && files.length !== 28))
    throw new SchemaMismatch("Unexpected release migration set");
  const expected = before ? files.slice(0, 27) : files;
  const { rows } = await query(
    "SELECT created_at, hash FROM drizzle.__drizzle_migrations ORDER BY id",
  );
  if (rows.length !== expected.length)
    throw new SchemaMismatch(
      "Migration count mismatch. Expected " +
        expected.length +
        ", saw " +
        rows.length,
    );
  expected.forEach((file, i) => {
    // Drizzle hashes raw file bytes, which differ for Windows checkouts.
    const lf = file.sql.join("--> statement-breakpoint").replace(/\r\n/g, "\n");
    const matches = [lf, lf.replace(/\n/g, "\r\n")].some(
      (sql) => createHash("sha256").update(sql).digest("hex") === rows[i].hash,
    );
    if (Number(rows[i].created_at) !== file.folderMillis || !matches)
      throw new SchemaMismatch("Migration history mismatch at index " + i);
  });

  // A matching migration journal alone does not guarantee a usable schema.
  const columns = await query(`
    SELECT t.relname || '.' || a.attname AS key,
           pg_catalog.format_type(a.atttypid, a.atttypmod) AS type,
           a.attnotnull, a.atthasdef
      FROM pg_catalog.pg_attribute a
      JOIN pg_catalog.pg_class t ON a.attrelid = t.oid
     WHERE t.relnamespace = 'public'::regnamespace
       AND t.relkind IN ('r', 'p') AND a.attnum > 0 AND NOT a.attisdropped
       AND pg_catalog.pg_table_is_visible(t.oid)
  `);
  const actual = new Map(columns.rows.map((row) => [row.key, row]));
  for (const table of Object.values(schema)) {
    for (const column of Object.values(getTableColumns(table))) {
      const key = getTableName(table) + "." + column.name;
      const row = actual.get(key);
      if (before && key === "study_subscriptions.bundle_id") {
        if (row) throw new SchemaMismatch("Unjournaled subscription bundle column");
        continue;
      }
      const type = column
        .getSQLType()
        .replace(/^varchar/, "character varying")
        .replace(/^timestamp$/, "timestamp without time zone");
      if (
        !row ||
        row.type !== type ||
        row.attnotnull !== column.notNull ||
        (column.hasDefault && !row.atthasdef)
      )
        throw new SchemaMismatch("Missing or incompatible column: " + key);
    }
  }

  // The ownership check after ON CONFLICT relies on a non-deferrable
  // original-transaction key. Account deletion also requires the cascading FK.
  const constraints = await query(`
    SELECT pg_get_constraintdef(oid) AS definition
    FROM pg_constraint
    WHERE conrelid = 'public.study_subscriptions'::regclass
      AND convalidated AND NOT condeferrable
  `);
  const definitions = new Set(constraints.rows.map((r) => r.definition));
  if (!definitions.has("PRIMARY KEY (environment, original_transaction_id)") ||
      !definitions.has("FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE"))
    throw new SchemaMismatch("Subscription ownership constraints mismatch");
}

// Only call for the production database. A legacy NULL bundle belongs to
// the original app in that environment, never to the TestFlight client.
export async function checkProductionSubscriptions(query: Query, before: boolean) {
  const unexpected = await query(`
    SELECT 1 FROM public.study_subscriptions
    WHERE environment <> 'Production'
    ${before ? "" : "OR (bundle_id IS NOT NULL AND bundle_id <> 'jp.tsumihon.ios')"}
    LIMIT 1
  `);
  if (unexpected.rows.length)
    throw new SchemaMismatch("Unexpected subscription environment or app");
}

async function main() {
  const mode = process.argv[2];
  if (process.argv.length > 3 || (mode && !["--production", "--before-0027"].includes(mode)))
    throw new SchemaMismatch("Unknown release check mode");
  const before = mode === "--before-0027";
  // Never load .env, fall back to DATABASE_URL, or print connection errors.
  const connectionString = process.env.RELEASE_DATABASE_URL;
  if (!connectionString)
    throw new SchemaMismatch("RELEASE_DATABASE_URL is required");
  const client = new pg.Client({
    connectionString,
    connectionTimeoutMillis: 5000,
  });
  try {
    await client.connect();
    await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    try {
      await client.query("SET LOCAL statement_timeout = '5s'");
      const query: Query = (sql) => client.query(sql);
      await checkReleaseSchema(query, before ? "before-0027" : "current");
      if (mode) await checkProductionSubscriptions(query, before);
    } finally {
      await client.query("ROLLBACK");
    }
  } finally {
    await client.end();
  }
  console.log(before ? "Pre-migration check only: 0027 still required" : "API schema matches");
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main().catch((error) => {
    console.error(
      error instanceof SchemaMismatch ? error.message : "Schema check failed",
    );
    process.exitCode = 1;
  });
}
