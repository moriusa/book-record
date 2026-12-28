import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { connect, articleUrl, articlePattern, chooseSite } from "./gsc-client.mjs";
import { day, endOfData, indexLabel, inspectionsDue, summarize, windows } from "./gsc-report.mjs";
import { execute } from "./gsc.mjs";

const site = "sc-domain:tsumihon.com";
const posts = ["a", "b"].map(id => ({ id, title: "本の記録 " + id, publishedAt: "2026-03-31T15:15:00Z" }));
const now = new Date("2026-04-01T07:00:00+09:00");
const row = (id, pos, impressions, clicks, query) => ({
  keys: [articleUrl(id), ...(query ? [query] : [])], position: pos, impressions, clicks, ctr: clicks / impressions,
});
function mockClient() {
  return {
    site,
    inspect: async id => ({ verdict: id === "a" ? "PASS" : "NEUTRAL", coverageState: "状態" }),
    async analytics(start, end, dimensions) {
      if (dimensions[0] === "date") return { rows: [], incomplete: "2026-03-30" };
      if (dimensions[0] === "query") return { rows: [{ ...row("a", 5, 100, 1), keys: ["本"] }] };
      return { rows: [row("a", 5, 100, 1, dimensions.length > 1 ? "本" : null)] };
    },
  };
}
function scratch(t) {
  const dir = mkdtempSync(join(tmpdir(), "tsumihon-gsc-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("only verified tsumihon properties and public article paths", () => {
  const entries = [site, "https://tsumihon.com/"].map(siteUrl => ({ siteUrl, permissionLevel: "siteRestrictedUser" }));
  assert.equal(chooseSite(entries), site);
  assert.equal(chooseSite(entries, "https://tsumihon.com/"), "https://tsumihon.com/");
  assert.throws(() => chooseSite([{ siteUrl: site, permissionLevel: "siteUnverifiedUser" }]));
  assert.throws(() => chooseSite([{ siteUrl: "https://other.example/", permissionLevel: "siteOwner" }]));
  const re = new RegExp(articlePattern);
  assert(re.test(articleUrl("a-b_12")));
  for (const s of ["", "category/test", "a?q=1", "a/preview"]) assert(!re.test(articleUrl(s)));
  assert(!re.test("https://tsumihonXcom/blog/a"));
});

test("read-only OAuth, Search Analytics pagination, URL inspection, sanitized failure", async () => {
  const cfg = { email: "test@example.org", key: generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey };
  const requests = [];
  async function stub(url, options) {
    assert.equal(options.redirect, "error");
    if (url.endsWith("/token")) {
      const jwt = options.body.get("assertion");
      const claims = JSON.parse(Buffer.from(jwt.split(".")[1], "base64url"));
      assert.equal(claims.scope, "https://www.googleapis.com/auth/webmasters.readonly");
      return Response.json({ access_token: "fake" });
    }
    assert.equal(options.headers.Authorization, "Bearer fake");
    if (url.endsWith("/sites")) return Response.json({ siteEntry: [{ siteUrl: site, permissionLevel: "siteFullUser" }] });
    const body = JSON.parse(options.body);
    if (url.endsWith("index:inspect")) {
      assert.equal(body.siteUrl, site);
      assert.equal(body.inspectionUrl, articleUrl("a"));
      return Response.json({ inspectionResult: { indexStatusResult: { verdict: "PASS" } } });
    }
    assert(url.includes("sc-domain%3Atsumihon.com/searchAnalytics/query"));
    assert.equal(body.dataState, "final");
    assert.equal(body.dimensionFilterGroups[0].filters[0].expression, articlePattern);
    requests.push(body.startRow);
    return Response.json({ rows: Array(body.startRow ? 2 : 25000).fill({}) });
  }
  const c = await connect(cfg, stub);
  assert.equal((await c.analytics("2026-03-01", "2026-03-02", ["page"])).rows.length, 25002);
  assert.deepEqual(requests, [0, 25000]);
  assert.equal((await c.inspect("a")).verdict, "PASS");
  await assert.rejects(c.inspect("../test"));
  await assert.rejects(connect(cfg, async url => url.endsWith("/token")
    ? Response.json({ access_token: "fake" })
    : Response.json({ error: { message: "SECRET", details: [{ reason: "SERVICE_DISABLED" }] } }, { status: 403 })),
    err => /403/.test(err.message) && !err.message.includes("SECRET"));
});

test("Tokyo publication checkpoints and resuming missed inspections", () => {
  assert.equal(day(posts[0].publishedAt), "2026-04-01");
  const p = posts[0];
  const due = (today, checked, verdict = "PASS") => inspectionsDue([p], { a: { ...p, day: checked, verdict } }, today).length;
  assert.equal(due("2026-04-01", "2026-04-01"), 0);
  assert.equal(due("2026-04-03", "2026-04-01"), 0);
  for (const [n, last] of [[4, 1], [8, 4], [15, 8], [17, 4]]) assert.equal(due("2026-04-" + String(n).padStart(2, "0"), "2026-04-" + String(last).padStart(2, "0")), 1);
  assert.equal(due("2026-04-22", "2026-04-15", "NEUTRAL"), 1);
  assert.equal(due("2026-04-22", "2026-04-15"), 0);
  assert.equal(due("2026-05-15", "2026-04-15"), 1);
  assert.equal(indexLabel({ verdict: "VERDICT_UNSPECIFIED" }), "判定不明");
  assert.equal(indexLabel({ verdict: "NEUTRAL", coverageState: "URL が Google に認識されていません" }), "未認識");
  assert.equal(indexLabel({ verdict: "NEUTRAL", coverageState: "クロール済み - インデックス未登録" }), "クロール済み・未登録");
  assert.equal(inspectionsDue(posts, {}, "2026-04-02", true).length, 0);
});

test("Pacific data dates, leap month and January comparison", () => {
  assert.equal(day(now, "America/Los_Angeles"), "2026-03-31");
  assert.equal(endOfData("2026-03-31", "2026-03-30"), "2026-03-29");
  assert.equal(endOfData("2026-03-31", undefined, [{ keys: ["2026-03-29"] }]), "2026-03-29");
  const feb = windows("2024-03-01", "2024-02-27").monthly;
  assert.equal(feb.partial, true);
  assert.equal(feb.previousEnd, "2024-01-27");
  assert.equal(windows("2024-03-04", "2024-03-01").monthly.end, "2024-02-29");
  const december = windows("2026-01-02", "2025-12-31");
  assert.equal(december.monthly.previousStart, "2025-11-01");
  assert.equal(december.weekly.start, "2025-12-25");
  assert.equal(december.daily.previousEnd, "2025-12-03");
});

test("weighted metrics ignore query omissions; competing URLs are review candidates", () => {
  const current = [row("a", 5, 90, 1), row("b", 15, 10, 1)];
  const s = summarize({ current, previous: [row("b", 8, 12, 1)], pairs: current.map(x => ({ ...x, keys: [...x.keys, "同じ検索語"] })) });
  assert.equal(s.totals.ctr, 0.02);
  assert.equal(s.totals.position, 6);
  assert.equal(s.low.length, 1);
  assert.equal(s.near.length, 1);
  assert.equal(s.falling[0].drop, 7);
  assert.equal(s.overlaps.length, 1);
});

test("large batches limit concurrent inspections and persist each URL once", async t => {
  const dir = scratch(t), client = mockClient();
  const batch = Array.from({ length: 17 }, (_, i) => ({ ...posts[0], id: "post" + i }));
  const seen = new Set();
  let active = 0, peak = 0;
  client.inspect = async id => {
    seen.add(id);
    peak = Math.max(peak, ++active);
    await new Promise(resolve => setImmediate(resolve));
    active--;
    return { verdict: "PASS" };
  };
  const result = await execute("index", { dir, client, now, posts: batch, pause: async () => {} });
  assert.deepEqual(result.errors, []);
  assert.equal(peak, 6);
  assert.equal(result.inspected, batch.length);
  assert.equal(seen.size, batch.length);
  assert.deepEqual(new Set(Object.keys(JSON.parse(readFileSync(join(dir, "index.json"), "utf8")).items)), seen);
});

test("daily writes reports, avoids repeat checks, finalizes a partial month", async t => {
  const dir = scratch(t), client = mockClient();
  const args = { dir, now, client, posts, pause: async () => {} };
  const first = await execute("daily", args);
  assert.deepEqual(first.errors, []);
  assert.equal(first.reports.length, 3);
  assert.equal(first.inspected, 2);
  assert(existsSync(join(dir, "weekly", "2026-03-30.md")));
  const month = () => readFileSync(join(dir, "monthly", "2026-03.md"), "utf8");
  assert.match(month(), /速報/);
  assert.equal((await execute("after", args)).inspected, 0);
  const original = client.analytics;
  client.analytics = async (a, b, dims) => dims[0] === "date" ? { incomplete: "2026-04-01" } : original(a, b, dims);
  const next = { ...args, now: new Date("2026-04-03T07:00:00+09:00") };
  assert.equal((await execute("daily", next)).reports.length, 2);
  assert.doesNotMatch(month(), /速報/);
  assert.equal((await execute("daily", next)).reports.length, 1);
});

test("an inspection failure is not a non-indexed URL; resume only pending IDs", async t => {
  const dir = scratch(t), client = mockClient();
  client.inspect = async id => { if (id === "b") throw new Error("HTTP 403"); return { verdict: "PASS" }; };
  const args = { dir, now, client, posts, pause: async () => {} };
  const first = await execute("after", args);
  assert.equal(first.errors.length, 1);
  assert.equal(first.inspected, 1);
  assert.equal(first.pending, 1);
  assert.match(readFileSync(join(dir, "index.md"), "utf8"), /未検査/);
  assert.equal((await execute("after", { ...args, client: mockClient() })).inspected, 1);
});

test("daily chart rolls forward off Monday and after refreshes only inventory and inspections", async t => {
  const dir = scratch(t), client = mockClient();
  const input = [...posts, { ...posts[0], id: "extra", title: "</script><img src=x>", category: ["本"] }];
  const args = { dir, now, client, posts, pause: async () => {},
    getSitemap: async () => new Map(input.map(p => [p.id, p.publishedAt])) };
  const html = (file = "latest") => readFileSync(join(dir, file + ".html"), "utf8");
  const value = () => JSON.parse(html().match(/const source=(.*);/)[1]);
  const first = await execute("daily", args);
  assert.deepEqual(first.errors, []);
  assert.equal(html(), html("SEO-2026-04-01"));
  assert.equal(value()[7].range.end, first.dashboard.end);
  const before = html();
  const analytics = client.analytics;
  client.analytics = async () => { throw new Error("unnecessary analytics request"); };
  const second = await execute("after", { ...args, posts: input });
  assert.deepEqual(second.errors, []);
  assert.equal(second.inspected, 1);
  assert.equal(second.dashboard.sitemap, 3);
  assert.doesNotMatch(html(), /<img src=x>/);
  assert.equal(value().articles[2].title, input[2].title);
  assert.notEqual(before, html());
  const saved = html();
  const tomorrow = { ...args, now: new Date("2026-04-02T07:00:00+09:00") };
  assert.ok((await execute("daily", tomorrow)).errors.length);
  assert.equal(saved, html());
  assert.equal((await execute("after", tomorrow)).dashboard, undefined);
  assert.equal(saved, html());
  client.analytics = async (a, b, dims, state) => {
    if (dims[0] !== "date") return analytics(a, b, dims);
    if (state === "all") return { incomplete: "2026-03-31", rows: [] };
    return { rows: [{ keys: [b], impressions: 0, position: 0, clicks: 0, ctr: 0 }] };
  };
  const next = await execute("daily", tomorrow);
  assert.deepEqual(next.errors, []);
  assert.equal(next.reports.some(r => r.kind === "weekly"), false);
  assert.equal(value()[7].range.end, "2026-03-30");
  assert.deepEqual(value().days[0][1], [0, 0, null, null]);
  assert.equal(saved, html("SEO-2026-04-01"));
  assert.equal(html(), html("SEO-2026-04-02"));
});
