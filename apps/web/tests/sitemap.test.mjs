// Run from apps/web with node --experimental-strip-types --test tests/sitemap.test.mjs
import assert from "node:assert/strict";
import test from "node:test";

process.env.MICROCMS_SERVICE_DOMAIN = "sitemap-test";
process.env.MICROCMS_API_KEY = "test";
const { getBlogPostIndex, getRecentBlogPosts } = await import("../src/lib/microcms.ts");

test("a publication crossing a page boundary appears on the next sitemap read", async (t) => {
  const posts = Array.from({ length: 200 }, (_, i) => ({ id: String(i) }));
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const query = new URL(url).searchParams;
    const offset = Number(query.get("offset"));
    const limit = Number(query.get("limit"));
    requests.push({ offset, options });
    return Response.json({
      contents: posts.slice(offset, offset + limit),
      totalCount: posts.length,
    });
  });

  const read = () => getBlogPostIndex({ fresh: true });
  assert.deepEqual(await read(), posts);
  posts.unshift({ id: "new" });
  assert.deepEqual(await read(), posts);
  posts.splice(1, 1);
  assert.deepEqual(await read(), posts);
  assert.deepEqual(requests.map((r) => r.offset), [0, 100, 0, 100, 200, 0, 100]);
  for (const { options } of requests) {
    assert.equal(options.cache, "no-store");
    assert.equal(options.next, undefined);
  }
});

test("a failed or incomplete page cannot silently drop sitemap entries", async (t) => {
  const pages = [
    Response.json({ contents: [{ id: "first" }], totalCount: 101 }),
    new Response(null, { status: 503 }),
    Response.json({ contents: [], totalCount: 1 }),
    Response.json({ contents: [{ id: "a" }, { id: "a" }], totalCount: 2 }),
  ];
  t.mock.method(globalThis, "fetch", async () => pages.shift());
  const read = () => getBlogPostIndex({ fresh: true });
  await assert.rejects(read(), /503/);
  await assert.rejects(read(), /Incomplete blog index/);
  await assert.rejects(read(), /Incomplete blog index/);
});

test("ordinary blog reads and static params keep their tagged cache", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ contents: [], totalCount: 0 }),
  );
  await getRecentBlogPosts();
  await getBlogPostIndex();
  assert.equal(fetch.mock.callCount(), 2);
  for (const call of fetch.mock.calls) {
    const options = call.arguments[1];
    assert.deepEqual(options.next, { revalidate: 3600, tags: ["blog"] });
    assert.equal(options.cache, undefined);
  }
});
