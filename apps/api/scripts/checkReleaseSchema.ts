import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { getTableColumns, getTableName } from "drizzle-orm";
import { readMigrationFiles } from "drizzle-orm/migrator";
import pg from "pg";
import * as schema from "../src/db/schema.js";

type Query = (sql: string) => Promise<{ rows: Record<string, unknown>[] }>;

class SchemaMismatch extends Error {}

// This runs once before release, never on the Lambda request path.
export async function checkReleaseSchema(query: Query) {
  const files = readMigrationFiles({
    migrationsFolder: fileURLToPath(new URL("../drizzle/", import.meta.url)),
  });
  const { rows } = await query(
    "SELECT created_at, hash FROM drizzle.__drizzle_migrations ORDER BY id",
  );
  if (files.length < 27 || rows.length !== files.length)
    throw new SchemaMismatch(
      "Migration count mismatch. Expected " +
        files.length +
        ", saw " +
        rows.length,
    );
  files.forEach((file, i) => {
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
}

async function main() {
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
      await checkReleaseSchema((sql) => client.query(sql));
    } finally {
      await client.query("ROLLBACK");
    }
  } finally {
    await client.end();
  }
  console.log("API migration history and columns match");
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
