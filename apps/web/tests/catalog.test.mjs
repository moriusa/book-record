import assert from "node:assert/strict";
import test from "node:test";
import {
  fetchBookWithRetry,
  fetchCatalog,
} from "../src/lib/fetchBookWithRetry.ts";
import { GET } from "../src/app/api/recent-books/route.ts";

const endpoint = "https://api.invalid/books/catalog";

function mockRequests(t, ...responses) {
  const deadlines = [];
  let elapsed = 0;
  t.mock.method(performance, "now", () => elapsed);
  t.mock.method(AbortSignal, "timeout", (ms) => {
    deadlines.push(ms);
    return new AbortController().signal;
  });
  t.mock.method(globalThis, "setTimeout", (resolve, ms) => {
    elapsed += ms;
    resolve();
  });
  const fetch = t.mock.method(globalThis, "fetch", async () => {
    const [ms, response] = responses.shift();
    elapsed += ms;
    if (response instanceof Error) throw response;
    return response;
  });
  return { deadlines, fetch };
}

test("a cold catalog read can finish in five seconds without a duplicate", async (t) => {
  const { deadlines, fetch } = mockRequests(t, [5000, Response.json([])]);
  const options = { next: { revalidate: 3600 } };
  assert.equal((await fetchCatalog(endpoint, options)).status, 200);
  assert.deepEqual(deadlines, [8000]);
  assert.deepEqual(fetch.mock.calls[0].arguments[1].next, options.next);
});

test("catalog timeouts are not retried or turned into missing books", async (t) => {
  const timeout = new DOMException("timeout", "TimeoutError");
  const { deadlines } = mockRequests(t, [8000, timeout]);
  await assert.rejects(fetchCatalog(endpoint), { name: "TimeoutError" });
  assert.deepEqual(deadlines, [8000]);
});

test("a 404 remains a single uncached lookup for the ISBN fallback", async (t) => {
  const { fetch } = mockRequests(t, [10, new Response(null, { status: 404 })]);
  const response = await fetchCatalog(endpoint, { cache: "no-store" });
  assert.equal(response.status, 404);
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(fetch.mock.calls[0].arguments[1].cache, "no-store");
});

test("an early transient failure gets one fresh attempt within the total budget", async (t) => {
  const { deadlines, fetch } = mockRequests(
    t,
    [5000, new Response(null, { status: 503 })],
    [500, Response.json([])],
  );
  assert.equal((await fetchCatalog(endpoint)).status, 200);
  assert.deepEqual(deadlines, [8000, 2700]);
  const [first, second] = fetch.mock.calls;
  assert.notEqual(first.arguments[1].signal, second.arguments[1].signal);
});

test("respect Retry-After and avoid retries too late to be useful", async (t) => {
  const { deadlines } = mockRequests(
    t,
    [100, new Response(null, { status: 429, headers: { "Retry-After": "2" } })],
    [7200, new Response(null, { status: 502 })],
  );
  assert.equal((await fetchCatalog(endpoint)).status, 429);
  assert.equal((await fetchCatalog(endpoint)).status, 502);
  assert.deepEqual(deadlines, [8000, 8000]);
});

test("a connection failure retries once and preserves the last server error", async (t) => {
  const { deadlines } = mockRequests(
    t,
    [100, new TypeError("connection reset")],
    [100, new Response(null, { status: 503 })],
  );
  assert.equal((await fetchCatalog(endpoint)).status, 503);
  assert.deepEqual(deadlines, [8000, 4000]);
});

test("external ISBN requests retain their separate timeout and retry", async (t) => {
  const { deadlines } = mockRequests(
    t,
    [4000, new DOMException("timeout", "TimeoutError")],
    [100, Response.json([])],
  );
  assert.equal((await fetchBookWithRetry(endpoint)).status, 200);
  assert.deepEqual(deadlines, [4000, 4000]);
});

test("only public recent book feeds are shared, and failures stay 503", async (t) => {
  const old = process.env.NEXT_PUBLIC_API_URL;
  process.env.NEXT_PUBLIC_API_URL = "https://api.invalid/";
  t.after(() => {
    if (old === undefined) delete process.env.NEXT_PUBLIC_API_URL;
    else process.env.NEXT_PUBLIC_API_URL = old;
  });
  const { fetch } = mockRequests(
    t,
    [5000, Response.json({ all: [] })],
    [100, Response.json([])],
    [8000, new DOMException("timeout", "TimeoutError")],
  );
  const read = (query = "") => GET(new Request("https://web.invalid/" + query));
  assert.deepEqual(await (await read()).json(), { all: [] });
  assert.equal(
    (await read("?candidates=1")).headers.get("cache-control"),
    "public, max-age=0, s-maxage=900",
  );
  assert.equal((await read()).status, 503);
  const [general, candidates] = fetch.mock.calls.map((call) => call.arguments);
  assert.equal(general[0], "https://api.invalid/recent-books?byGenre=1");
  assert.equal(general[1].next.revalidate, 60);
  assert.equal(candidates[0], "https://api.invalid/recent-books/candidates");
  assert.equal(candidates[1].next.revalidate, 900);
});
