import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { handleError, requestLog } from "../src/middleware/requestLog.js";
import type { AppEnv } from "../src/types/hono.js";

const privateId = "d4f5c123-1212-4e12-b0a1-3e55c47395c9";
const isbn = "9780140328721";

function capture(t: TestContext) {
  const app = new Hono<AppEnv>();
  app.onError(handleError);
  app.use("*", requestLog);
  const lines: string[] = [];
  for (const level of ["info", "warn", "error"] as const) {
    t.mock.method(console, level, (line: string) => lines.push(line));
  }
  t.after(() => {
    assert.doesNotMatch(
      lines.join(" "),
      /Bearer|private|example\.invalid|9780140328721|192\.0\.2\.1/i,
    );
    assert(!lines.join(" ").includes(privateId));
  });
  return { app, lines };
}

test("4xx logs classify registered routes without logging request or response values", async (t) => {
  const { app, lines } = capture(t);
  const books = new Hono<AppEnv>();
  books.get("/search", (c) => c.body(null, 400));
  books.get("/catalog/:isbn", (c) => c.json({ message: "private" }, 404));
  books.get("/:id", (c) => c.body(null, 404));
  books.get("/", (c) => c.body(null, 401));
  books.post("/", (c) => c.body(null, 409));
  books.patch("/:id", (c) => c.json({ current: "private review" }, 409));
  app.route("/books", books);
  app.get("/users/:id", (c) => c.body(null, 404));
  app.get("/membership/insights", (c) => c.body(null, 403));
  app.get("/limited", () => {
    throw new HTTPException(429);
  });
  app.post("/auth/apple/notifications", (c) => c.body(null, 401));

  for (const [method, path, status, result] of [
    ["GET", "/books/search", 400, "invalid_request"],
    ["GET", "/books/catalog/" + isbn, 404, "catalog_miss"],
    ["GET", "/books/" + privateId, 404, "not_found"],
    ["GET", "/users/" + privateId, 404, "not_found"],
    ["GET", "/private/unknown", 404, "route_not_found"],
    ["GET", "/books", 401, "auth_missing"],
    ["GET", "/books", 401, "auth_rejected"],
    ["POST", "/books", 409, "duplicate_book"],
    ["PATCH", "/books/" + privateId, 409, "revision_conflict"],
    ["GET", "/membership/insights", 403, "forbidden"],
    ["GET", "/limited", 429, "rate_limited"],
    ["POST", "/auth/apple/notifications", 401, "notification_rejected"],
  ] as const) {
    const before = lines.length;
    const response = await app.request(path + "?keyword=private&isbn=" + isbn, {
      method,
      headers: {
        "x-forwarded-for": "192.0.2.1",
        cookie: "private-cookie",
        ...(result !== "auth_missing" && {
          Authorization: "Bearer private-token",
        }),
      },
      body: method === "GET" ? undefined : "private@example.invalid",
    });
    assert.equal(response.status, status);
    assert.equal(lines.length, before + 1);
    const entry = JSON.parse(lines[before]);
    assert.equal(entry.status, status);
    assert.equal(entry.result, result);
    if (result === "invalid_request")
      assert.equal(entry.route, "/books/search");
    if (result === "catalog_miss")
      assert.equal(entry.route, "/books/catalog/:isbn");
    if (result === "revision_conflict") {
      assert.deepEqual(await response.json(), { current: "private review" });
    }
  }
});

test("slow and failed requests keep safe timing and failure codes without extra completion events", async (t) => {
  const { app, lines } = capture(t);
  t.mock.timers.enable({ apis: ["setTimeout"] });
  app.get("/slow/:id", () => {
    t.mock.timers.tick(2500);
    throw Object.assign(new Error("private database query"), {
      code: "ECONNRESET",
    });
  });
  app.get("/healthy", (c) => c.body(null, 204));
  assert.equal((await app.request("/slow/" + privateId)).status, 503);
  assert.equal((await app.request("/healthy")).status, 204);
  t.mock.timers.tick(3000);
  assert.equal(lines.length, 3);
  const [slow, failed, healthy] = lines.map((line) => JSON.parse(line));
  assert.equal(slow.event, "slow_request");
  assert.equal(slow.route, "/slow/:id");
  assert.equal(failed.failure, "ECONNRESET");
  assert.equal(healthy.status, 204);
  assert.equal(failed.result, undefined);
  assert.equal(healthy.result, undefined);
});
