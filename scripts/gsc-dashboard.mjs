import { readFileSync } from "node:fs";
import { articleUrl } from "./gsc-client.mjs";
import { day, shift, indexLabel, summarize, windows } from "./gsc-report.mjs";

export async function fetchSitemap() {
  const response = await fetch("https://tsumihon.com/sitemap.xml", {
    redirect: "error", cache: "no-store", signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("sitemap");
  const xml = await response.text();
  if (!xml.includes("</urlset>")) throw new Error("sitemap");
  const urls = new Map();
  for (const [block] of xml.matchAll(/<url>[\s\S]*?<\/url>/g)) {
    const id = block.match(/<loc>https:\/\/tsumihon\.com\/blog\/([a-zA-Z0-9_-]+)<\/loc>/)?.[1];
    if (id) urls.set(id, block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] || null);
  }
  if (!urls.size) throw new Error("sitemap");
  return urls;
}

// Recalculate the rolling week every day, independently of the Monday archive.
export async function rolling(client, today, daily, week) {
  const { start, end, previousStart } = daily.range;
  const r = windows(today, end).weekly;
  const get = async (from, to, dims) => (await client.analytics(from, to, dims)).rows;
  const queriesBefore = range => get(range.previousStart, range.previousEnd, ["query"]);
  const weekly = week ?? {
    range: r, site: client.site,
    current: await get(r.start, end, ["page"]),
    previous: await get(r.previousStart, r.previousEnd, ["page"]),
    queries: await get(r.start, end, ["query"]),
    pairs: await get(r.start, end, ["page", "query"]),
  };
  return {
    day: today, site: client.site, start, end,
    days: await get(previousStart, end, ["date"]),
    week: { ...weekly, priorQueries: await queriesBefore(r) },
    priorQueries: await queriesBefore(daily.range),
  };
}

// GSC returns position 0 on days without impressions. No rank or CTR exists then.
const metrics = r => r && [r.clicks, r.impressions, r.impressions ? r.ctr : null, r.impressions ? r.position : null];
const pageId = url => url.split("/").at(-1);
function period(data) {
  const { totals, previousTotals } = summarize(data);
  const rows = (list, page) => list.map(r => [page ? pageId(r.keys[0]) : r.keys[0], metrics(r)]);
  return {
    range: data.range, now: metrics(totals), prev: metrics(previousTotals),
    pages: rows(data.current, true), previous: rows(data.previous, true),
    terms: rows(data.queries), before: rows(data.priorQueries),
    pairs: data.pairs.map(r => [pageId(r.keys[0]), r.keys[1], metrics(r)]),
  };
}

export function dashboard({ daily, extra, posts, history, sitemap, today, timestamp, warning }) {
  if (extra.day !== today || extra.site !== daily.site || extra.end !== daily.range.end ||
      extra.start !== daily.range.start || extra.week.range.end !== extra.end)
    throw new Error("集計期間またはプロパティが一致しません。");
  const articles = posts.map(p => {
    const v = history[p.id]?.publishedAt === p.publishedAt ? history[p.id] : undefined;
    const last = sitemap?.get(p.id);
    const published = day(p.publishedAt);
    const mismatch = Boolean(v?.googleCanonical && v.googleCanonical !== articleUrl(p.id));
    const ok = v?.verdict === "PASS";
    return {
      id: p.id, title: p.title, category: [p.category].flat().filter(Boolean)[0] || "未分類",
      published, checked: v?.day, label: indexLabel(v), reason: v?.coverageState,
      crawl: v?.lastCrawlTime, modified: last, listed: sitemap?.has(p.id),
      fresh: last && v?.lastCrawlTime ? Date.parse(v.lastCrawlTime) >= Date.parse(last) : null,
      ok, mismatch, attention: mismatch || v?.verdict === "FAIL" ||
        (!ok && shift(published, 14) <= today) || sitemap?.has(p.id) === false,
    };
  });
  const data = {
    today, timestamp, articles, warning,
    days: extra.days.map(r => [r.keys[0], metrics(r)]),
    28: period({ ...daily, priorQueries: extra.priorQueries }), 7: period(extra.week),
  };
  const asset = name => readFileSync(new URL("./gsc-dashboard/" + name, import.meta.url), "utf8");
  return asset("index.html").replace("/*STYLE*/", () => asset("style.css"))
    .replace("/*VIEW*/", () => asset("view.js"))
    .replace("/*DATA*/", () => JSON.stringify(data).replaceAll("<", "\\u003c"));
}
