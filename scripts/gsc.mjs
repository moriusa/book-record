import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import { blogApi, checkId, configuration } from "./blog-api.mjs";
import { articleUrl, connect, credentials } from "./gsc-client.mjs";
import { dashboard, fetchSitemap, rolling } from "./gsc-dashboard.mjs";
import { day, endOfData, indexLabel, indexReport, inspectionsDue, performanceReport, shift, windows } from "./gsc-report.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const folder = join(root, ".blog", "search-console");
const options = { encoding: "utf8", mode: 0o600 };
function save(path, data) {
  mkdirSync(dirname(path), { recursive: true });
  const temp = path + "." + process.pid + ".tmp";
  writeFileSync(temp, typeof data === "string" ? data : JSON.stringify(data, null, 2) + "\n", options);
  renameSync(temp, path);
}
const read = (path, fallback) => existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : fallback;
const issue = err => err.message.slice(0, 220);

export async function cutoff(client, now) {
  const pt = day(now, "America/Los_Angeles");
  const start = shift(pt, -10);
  const { incomplete } = await client.analytics(start, pt, ["date"], "all");
  const final = incomplete ? [] : (await client.analytics(start, pt, ["date"])).rows;
  return endOfData(pt, incomplete, final);
}

export async function reportData(client, range) {
  const get = async (dims, prior = false) =>
    (await client.analytics(prior ? range.previousStart : range.start, prior ? range.previousEnd : range.end, dims)).rows;
  return {
    range, site: client.site, current: await get(["page"]), previous: await get(["page"], true),
    queries: await get(["query"]), pairs: await get(["page", "query"]),
  };
}

export async function collectReports({ client, posts, now, dir, mode, status }) {
  const today = day(now);
  const end = await cutoff(client, now);
  const ranges = windows(today, end);
  const monday = shift(today, -((new Date(today).getUTCDay() + 6) % 7));
  const weekly = join(dir, "weekly", monday);
  const monthly = join(dir, "monthly", ranges.monthly.month);
  const lastMonth = read(monthly + ".json", null);
  const todo = mode === "daily" ? ["daily"] : [mode];
  // Also catch up if the computer was asleep on Monday or on the first of the month.
  if (mode === "daily" && !existsSync(weekly + ".md")) todo.push("weekly");
  if (mode === "daily" && (!existsSync(monthly + ".md") || !lastMonth || lastMonth.range.partial)) todo.push("monthly");
  const collected = {};
  async function collect(kind) {
    const range = ranges[kind];
    if (range.end < range.start) throw new Error("対象月の確定データがまだありません。");
    const data = await reportData(client, range);
    collected[kind] = data;
    const file = { daily: join(dir, "daily", today), weekly, monthly }[kind];
    const md = performanceReport(data, posts);
    save(file + ".json", data);
    save(file + ".md", md);
    if (kind === "daily") save(join(dir, "latest.md"), md);
    status.reports.push({ kind, file, range, pages: data.current.length, terms: data.queries.length });
  }
  for (const kind of todo) {
    try { await collect(kind); }
    catch (err) { status.errors.push(kind + " " + issue(err)); }
  }
  return collected;
}

async function refreshDashboard({ client, now, posts, dir, mode, status }, reports, getSitemap) {
  const today = day(now);
  const stem = join(dir, "daily", today);
  const cache = stem + "-chart.json";
  const daily = mode === "daily" ? reports?.daily : read(stem + ".json");
  if (!daily) return;
  if (daily.site !== client.site) throw new Error("集計対象のプロパティが一致しません。");
  const extra = reports?.daily ? await rolling(client, today, daily, reports.weekly) : read(cache);
  if (!extra) return;
  const state = read(join(dir, "index.json"), { site: client.site, items: {} });
  if (state.site !== client.site) throw new Error("検査記録のプロパティが一致しません。");
  let sitemap;
  try { sitemap = await getSitemap(); } catch { status.errors.push("サイトマップを取得できませんでした。"); }
  const timestamp = new Date().toISOString();
  const html = dashboard({ daily, extra, posts, history: state.items, sitemap, today, timestamp,
    warning: status.errors.length ? "一部の取得に失敗しました。検査日と未確認の項目をご確認ください。" : "" });
  if (reports?.daily) save(cache, extra);
  const archive = join(dir, "SEO-" + today + ".html");
  const file = join(dir, "latest.html");
  save(archive, html);
  save(file, html);
  status.dashboard = { file, archive, timestamp, end: extra.end, days: extra.days.length,
    sitemap: sitemap ? posts.filter(p => sitemap.has(p.id)).length : null };
}

// Store each result immediately so interrupted runs can resume without rechecking the batch.
export async function collectIndex({ client, posts, now, dir, mode, status, pause = sleep }) {
  const today = day(now);
  const file = join(dir, "index.json");
  const state = read(file, { site: client.site, items: {} });
  if (state.site !== client.site) throw new Error("プロパティが変わったため以前の検査記録と分けてください。");
  const items = Object.assign(Object.create(null), state.items);
  const due = inspectionsDue(posts, items, today, mode === "after");
  // Leave headroom under the per-property quota, including other users of the property.
  let remaining = Math.max(0, 300 - Object.values(items).filter(v => v.day === today).length);
  if (mode !== "after") remaining = Math.max(0, remaining - 5);
  status.due = due.length;
  status.inspected = 0;
  mkdirSync(dir, { recursive: true });
  try {
    // Six staggered workers, each at most one request per second. All writes
    // stay synchronous and in this process. Drain in-flight reads on failure.
    const batch = due.slice(0, remaining);
    let cursor = 0, failure;
    async function worker(slot) {
      await pause(slot * 160);
      while (!failure && cursor < batch.length) {
        const p = batch[cursor++];
        const started = Date.now();
        try {
          const result = await client.inspect(p.id);
          const entry = { id: p.id, publishedAt: p.publishedAt, day: today,
            checkedAt: new Date().toISOString(), ...result };
          items[p.id] = entry;
          appendFileSync(join(dir, "inspections.jsonl"), JSON.stringify(entry) + "\n", options);
          save(file, { site: client.site, items });
          status.inspected++;
        } catch (error) {
          failure ??= error;
          return;
        }
        if (cursor < batch.length) await pause(Math.max(0, started + 1000 - Date.now()));
      }
    }
    await Promise.all(Array.from({ length: Math.min(6, batch.length) }, (_, i) => worker(i)));
    if (failure) throw failure;
  } finally {
    status.pending = due.length - status.inspected;
    save(join(dir, "index.md"), indexReport(posts, items, today));
    status.today = posts.filter(p => day(p.publishedAt) === today).map(p => ({
      url: articleUrl(p.id), result: indexLabel(items[p.id]), checked: items[p.id]?.day,
    }));
  }
}

export async function execute(mode, { client, posts, dir = folder, now = new Date(), pause,
  getSitemap = client ? async () => undefined : fetchSitemap } = {}) {
  if (!["doctor", "daily", "after", "weekly", "monthly", "index"].includes(mode))
    throw new Error("使い方　node scripts/gsc.mjs doctor | daily | after | weekly | monthly | index");
  const status = { mode, day: day(now), started: now.toISOString(), reports: [], errors: [] };
  try {
    if (!client) client = await connect(credentials(root));
    status.property = client.site;
    if (!posts) {
      const { domain, reader } = configuration(root);
      if (domain !== "tsumihon" || !reader) throw new Error("つみほんの公開用microCMS設定を確認してください。");
      posts = await blogApi({ domain, reader }).list();
    }
    if (!posts.length || posts.some(p => !checkId(p.id) || !p.publishedAt || !Number.isFinite(Date.parse(p.publishedAt))))
      throw new Error("公開記事の一覧と公開日時を確認してください。");
    status.published = posts.length;
    const args = { client, posts, dir, now, mode, status, pause };
    if (mode === "doctor") {
      status.end = await cutoff(client, now);
      const sample = await client.inspect(posts[0].id);
      status.sample = { url: articleUrl(posts[0].id), result: indexLabel(sample) };
    } else {
      let reports;
      if (["daily", "weekly", "monthly"].includes(mode)) {
        try { reports = await collectReports(args); } catch (err) { status.errors.push(issue(err)); }
      }
      if (["daily", "index", "after"].includes(mode)) {
        try { await collectIndex(args); } catch (err) { status.errors.push(issue(err)); }
        try { await refreshDashboard(args, reports, getSitemap); } catch (err) { status.errors.push(issue(err)); }
      }
    }
  } catch (err) {
    status.errors.push(issue(err));
  }
  status.finished = new Date().toISOString();
  save(join(dir, "status", status.day + "-" + mode + ".json"), status);
  return status;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = await execute(process.argv[2]);
    console.log(JSON.stringify(result, null, 2));
    if (result.errors.length) process.exitCode = 1;
  } catch (err) {
    console.error(issue(err));
    process.exitCode = 1;
  }
}
