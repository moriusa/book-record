import assert from "node:assert/strict";
import test from "node:test";
import { QueryClient } from "@tanstack/react-query";
import {
  HttpRequestError,
  queryRetryOptions,
  retryAfterMs,
} from "../src/lib/queryRetry.ts";

const failure = (status, delay) => new HttpRequestError(status, "error", delay);

function clientForTest(t) {
  const client = new QueryClient({
    defaultOptions: { queries: { ...queryRetryOptions, retryDelay: 0 } },
  });
  t.after(() => client.clear());
  return client;
}

test("client errors stop after one read and allow a manual retry", async (t) => {
  const client = clientForTest(t);
  for (const status of [400, 401, 403, 404, 405, 409, 410, 422, 451]) {
    const queryKey = ["read", status];
    const error = failure(status);
    let attempts = 0;
    const queryFn = async () => {
      if (++attempts === 1) throw error;
      return "ok";
    };
    await assert.rejects(client.fetchQuery({ queryKey, queryFn }), error);
    assert.equal(attempts, 1);
    assert.equal(await client.fetchQuery({ queryKey, queryFn }), "ok");
    assert.equal(attempts, 2);
  }
});

test("timeouts and rate limits have one retry, explicit opt-outs take precedence", async (t) => {
  const client = clientForTest(t);
  for (const status of [408, 429]) {
    let calls = 0;
    const queryFn = async () => {
      calls++;
      throw failure(status);
    };
    await assert.rejects(client.fetchQuery({ queryKey: [status], queryFn }));
    assert.equal(calls, 2);
    await assert.rejects(
      client.fetchQuery({ queryKey: [status], queryFn, retry: false }),
    );
    assert.equal(calls, 3);
  }
});

test("Retry-After accepts seconds and dates, never retries early for a long wait", (t) => {
  const now = Date.UTC(2026, 11, 28);
  t.mock.method(Date, "now", () => now);
  const delay = (value) =>
    retryAfterMs(
      new Response(null, {
        status: 429,
        headers: { "Retry-After": value },
      }),
    );
  assert.equal(delay("3"), 3000);
  assert.equal(delay(new Date(now + 8000).toUTCString()), 8000);
  assert.equal(delay("invalid"), undefined);
  assert.equal(queryRetryOptions.retryDelay(0, failure(429, delay("3"))), 3000);
  assert.equal(queryRetryOptions.retryDelay(0, failure(429, 0)), 1000);
  assert.equal(queryRetryOptions.retry(0, failure(429, delay("31"))), false);
  assert.equal(queryRetryOptions.retry(0, failure(503, delay("120"))), false);
});

test("temporary network and server failures still recover, writes are not replayed", async (t) => {
  const client = clientForTest(t);
  const failures = [new TypeError("network"), failure(502), failure(503)];
  const result = await client.fetchQuery({
    queryKey: ["transient"],
    queryFn: async () => {
      if (failures.length) throw failures.shift();
      return "ok";
    },
  });
  assert.equal(result, "ok");
  assert.equal(queryRetryOptions.retry(3, failure(500)), false);
  assert.deepEqual(
    [0, 1, 2].map((i) => queryRetryOptions.retryDelay(i, failure(500))),
    [1000, 2000, 4000],
  );
  let writes = 0;
  const mutation = client.getMutationCache().build(client, {
    mutationFn: async () => {
      writes++;
      throw failure(503);
    },
  });
  await assert.rejects(mutation.execute());
  assert.equal(writes, 1);
});
