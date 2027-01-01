import { phaseG } from "./phaseG.mjs";
import { phaseF } from "./phaseF.mjs";
import { phaseE } from "./phaseE.mjs";
// Run with node --import tsx --test test/reading.test.mjs and TEST_PG_PORT
// pointing to a local PostgreSQL server that permits temporary database creation.
import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { CognitoJwtVerifier } from "aws-jwt-verify";
import { JwtParseError } from "aws-jwt-verify/error";

test(
  "reading API on isolated PostgreSQL",
  { skip: !process.env.TEST_PG_PORT },
  async (t) => {
    const port = Number(process.env.TEST_PG_PORT);
    assert.ok(Number.isInteger(port) && port > 0 && port < 65536);
    const name = "test_reading_" + randomUUID().replaceAll("-", "");
    const admin = new pg.Client({
      host: "127.0.0.1",
      port,
      database: "postgres",
    });
    await admin.connect();
    await admin.query("CREATE DATABASE " + name);
    let pool;
    t.after(async () => {
      await pool?.end();
      await admin.query("DROP DATABASE " + name);
      await admin.end();
    });
    Object.assign(process.env, {
      DATABASE_URL: "postgresql://127.0.0.1:" + port + "/" + name,
      CORS_ORIGIN: "http://localhost:3000",
      AWS_LAMBDA_FUNCTION_NAME: "local-test",
      APPLE_NOTIFICATION_AUDIENCE: "jp.tsumihon.ios.dev",
      COGNITO_DOMAIN: "https://invalid.test",
      COGNITO_USER_POOL_ID: "ap-northeast-1_local",
      COGNITO_CLIENT_ID: "web",
      COGNITO_IOS_CLIENT_ID: "ios",
    });
    const { db } = await import("../src/db/index.ts");
    pool = db.$client;
    assert.equal(
      (await pool.query("select current_database() as name")).rows[0].name,
      name,
    );
    await migrate(db, {
      migrationsFolder: fileURLToPath(new URL("../drizzle", import.meta.url)),
    });
    const { default: app } = await import("../src/index.ts");
    const logs = [];
    for (const level of ["info", "error"])
      t.mock.method(console, level, (line) => logs.push(line));
    t.mock.method(CognitoJwtVerifier.prototype, "verify", async (key) => {
      if (key === "invalid") throw new JwtParseError("private-token");
      return {
        sub: key === "other" || key.startsWith("test-") ? key : "reader",
      };
    });
    let registrations = 0;
    t.mock.method(globalThis, "fetch", async (_, options) => {
      registrations++;
      return Response.json({
        sub: ["web", "ios"].includes(options.headers.Authorization.slice(7))
          ? "reader"
          : options.headers.Authorization.slice(7),
      });
    });
    const request = async (path, method = "GET", body, key = "web") => {
      const res = await app.request(
        path,
        {
          method,
          headers: {
            Authorization: "Bearer " + key,
            "Content-Type": "application/json",
          },
          body: typeof body === "string" ? body : JSON.stringify(body),
        },
        { lambdaContext: { awsRequestId: "local-request" } },
      );
      if (res.ok)
        assert.equal(res.headers.get("cache-control"), "private, no-store");
      return { status: res.status, data: await res.json() };
    };
    const first = await Promise.all(
      ["web", "ios"].map((key) => request("/books", "GET", undefined, key)),
    );
    for (const res of first) assert.deepEqual(res, { status: 200, data: [] });
    assert.equal((await pool.query("select * from users")).rowCount, 1);
    const before = registrations;
    const original = {
      title: "Test",
      author: "Test",
      isbn: "9780000000002",
      status: "COMPLETED",
      rating: 4,
      review: "private-review",
      completedAt: "2026-01-02",
    };
    const created = await request("/books", "POST", original);
    assert.equal(created.status, 201);
    assert.equal(created.data.readingRevision, 0);
    const id = created.data.id;
    const url = "/books/" + id;
    const favorite = "/reading-lists/favorites/" + id;
    const get = async () => (await request(url)).data;
    assert.deepEqual(await request("/books"), {
      status: 200,
      data: [created.data],
    });
    // This API has always provided full snapshots. A stale validator still needs both arrays.
    const snapshot = await app.request("/books?include=stamps&sync=1", {
      headers: { Authorization: "Bearer web", "If-None-Match": 'W/"s1-11111111-1111-4111-8111-111111111111"' },
    });
    assert.equal(snapshot.status, 200);
    assert.equal(snapshot.headers.get("cache-control"),"private, no-store");
    assert.deepEqual(await snapshot.json(),(await request("/books?include=stamps&sync=1")).data);
    for (const query of ["?include=stamps", "?include=stamps&sync=1"]) {
      const shelf = await request("/books" + query);
      assert.equal(shelf.status, 200);
      assert.deepEqual(shelf.data.books, [created.data]);
      assert.deepEqual(
        shelf.data.stamps.map((s) => s.code),
        [
          "finished.1",
          "note.1",
          "rating.1",
          "season.winter",
        ],
      );
      assert.ok(shelf.data.stamps.every((s) => s.userBookId === id));
    }
    assert.equal(registrations, before);
    assert.equal(
      (await request("/books/manual", "POST", { title: "Manual" })).data
        .readingRevision,
      0,
    );
    for (const path of [
      "/collections?view=compact",
      "/reading-lists?view=compact",
    ]) {
      assert.deepEqual(await request(path), { status: 200, data: [] });
    }
    await t.test(
      "bulk, lists and top ten preserve the reading record",
      async () => {
        const bulk = await request("/books/bulk", "POST", {
          books: [{ ...original, isbn: "9780000000019" }],
        });
        assert.equal(bulk.status, 201);
        assert.equal(
          (await request("/books?isbn=9780000000019")).data[0].readingRevision,
          0,
        );
        const list = await request("/reading-lists", "POST", { title: "Test" });
        await request("/reading-lists/" + list.data.id + "/items/" + id, "PUT");
        const item = (await request("/reading-lists")).data[0].items[0];
        assert.equal(item.readingRevision, 0);
        assert.equal(item.completedAt, original.completedAt);
        await request("/collections/items", "POST", { userBookId: id });
        assert.equal(
          (await request("/collections?view=compact")).data[0].items[0].id,
          id,
        );
        assert.deepEqual(await get(), created.data);
      },
    );
    await t.test(
      "single winner, fresh current, retry, nullable fields and legacy updates",
      async () => {
        const draft = { rating: 5, expectedRevision: 0 };
        const race = await Promise.all([
          request(url, "PATCH", draft),
          request(url, "PATCH", { ...draft, rating: 3 }, "ios"),
        ]);
        const [ok, conflict] = race.sort((a, b) => a.status - b.status);
        assert.equal(ok.status, 200);
        assert.equal(ok.data.readingRevision, 1);
        assert.equal(ok.data.completedAt, original.completedAt);
        assert.equal(conflict.status, 409);
        assert.deepEqual(conflict.data.current, ok.data);
        const retry = await request(url, "PATCH", {
          ...draft,
          rating: ok.data.rating,
        });
        assert.equal(retry.status, 409);
        assert.deepEqual(await get(), ok.data);
        const cleared = await request(url, "PATCH", {
          rating: null,
          review: null,
          completedAt: null,
          expectedRevision: 1,
        });
        assert.equal(cleared.data.readingRevision, 2);
        for (const key of ["review", "rating", "completedAt"])
          assert.equal(cleared.data[key], null);
        assert.equal(
          (await request(url, "PATCH", { review: original.review })).data
            .readingRevision,
          3,
        );
        for (const expectedRevision of [-1, 0.1, "3", null, 2147483648]) {
          assert.equal(
            (await request(url, "PATCH", { rating: 2, expectedRevision }))
              .status,
            400,
          );
        }
        assert.equal(
          (await request("/books/" + randomUUID(), "PATCH", draft)).status,
          404,
        );
        const other = await request(url, "PATCH", draft, "other");
        assert.equal(other.status, 404);
        assert.equal(other.data.current, undefined);
      },
    );
    await t.test(
      "favorite retries and malformed requests never toggle or change the record",
      async () => {
        const prior = await get();
        for (const isFavorite of [true, false]) {
          const set = () => request(favorite, "PUT", { isFavorite });
          assert.deepEqual(await set(), { status: 200, data: { isFavorite } });
          const after = await get();
          assert.deepEqual(after, {
            ...prior,
            updatedAt: after.updatedAt,
            isFavorite,
          });
          await set();
          assert.deepEqual(await get(), after);
        }
        const before = await get();
        for (const invalid of [
          {},
          null,
          " ",
          "{",
          { isFavorite: null },
          { isFavorite: "true" },
        ]) {
          assert.equal((await request(favorite, "PUT", invalid)).status, 400);
        }
        assert.equal(
          (await request(favorite, "PUT", { isFavorite: true }, "other"))
            .status,
          404,
        );
        assert.deepEqual(await get(), before);
        assert.equal((await request(favorite, "PUT")).status, 400);
        assert.deepEqual(await get(), before);
        assert.equal((await get()).readingRevision, prior.readingRevision);
      },
    );
    await phaseE(t, request, pool, logs);
    await phaseF(t, request, pool, db);
    await phaseG(t, request, pool, logs, app);
    await t.test(
      "JWT, database and unexpected errors are distinguishable without private logs",
      async () => {
        assert.equal(
          (await request(url, "GET", undefined, "invalid")).status,
          401,
        );
        const fail = t.mock.method(db, "select", () => {
          throw new Error("private-review", {
            cause: Object.assign(new Error(), { code: "ECONNRESET" }),
          });
        });
        assert.equal((await request(url)).status, 503);
        fail.mock.restore();
        const crash = t.mock.method(db, "transaction", () => {
          throw new Error("private-review");
        });
        assert.equal(
          (await request(favorite, "PUT", { isFavorite: true })).status,
          500,
        );
        crash.mock.restore();
        assert.ok(logs.some((line) => line.includes("local-request")));
        assert.ok(
          logs.some(
            (line) =>
              line.includes("ECONNRESET") && line.includes('"phase":"user"'),
          ),
        );
        assert.ok(
          logs.some(
            (line) =>
              line.includes('"status":500') &&
              line.includes('"phase":"handler"'),
          ),
        );
        assert.ok(logs.every((line) => !line.includes(id)));
        assert.doesNotMatch(
          logs.join(" "),
          /private-token|private-review|Bearer/,
        );
      },
    );
    const {phaseH}=await import("./phaseH.mjs");
    await phaseH(t,request,pool,app);
  },
);
