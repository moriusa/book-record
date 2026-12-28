import { articleUrl } from "./gsc-client.mjs";

export const day = (date, timeZone = "Asia/Tokyo") =>
  new Intl.DateTimeFormat("sv-SE", { timeZone }).format(new Date(date));
export function shift(date, delta) {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}
const age = (today, published) => Math.round((Date.parse(today) - Date.parse(published)) / 86400000);
const earlier = (a, b) => a < b ? a : b;

export function endOfData(pt, firstIncomplete, finalized = []) {
  if (firstIncomplete) return earlier(shift(pt, -1), shift(firstIncomplete, -1));
  // Sparse sites can have no rows on a day. Do not infer that a missing day was zero.
  const latest = finalized.map(r => r.keys[0]).sort().at(-1);
  const fallback = shift(pt, -3);
  return earlier(shift(pt, -1), latest && latest > fallback ? latest : fallback);
}

export function windows(today, end) {
  const rolling = (kind, days) => ({
    kind, start: shift(end, 1 - days), end,
    previousStart: shift(end, 1 - days * 2), previousEnd: shift(end, -days),
  });
  const monthEnd = shift(today.slice(0, 7) + "-01", -1);
  const start = monthEnd.slice(0, 7) + "-01";
  const previousEnd = shift(start, -1);
  const previousStart = previousEnd.slice(0, 7) + "-01";
  const partial = end < monthEnd;
  const month = {
    kind: "monthly", month: start.slice(0, 7), partial, start, end: earlier(end, monthEnd),
    previousStart, previousEnd: partial ? earlier(previousEnd, shift(previousStart, age(end, start))) : previousEnd,
  };
  return { weekly: rolling("weekly", 7), daily: rolling("daily", 28), monthly: month };
}

export function indexLabel(item) {
  if (!item) return "未検査";
  if (item.verdict === "NEUTRAL") {
    const reason = item.coverageState ?? "";
    if (reason.includes("認識されていません")) return "未認識";
    if (reason.includes("クロール済み") && reason.includes("未登録")) return "クロール済み・未登録";
  }
  return ({ PASS: "登録済み", FAIL: "エラー", NEUTRAL: "除外", PARTIAL: "要確認" })[item.verdict] ?? "判定不明";
}

export function inspectionsDue(posts, history, today, todayOnly = false) {
  return posts.flatMap(p => {
    const published = day(p.publishedAt);
    const elapsed = age(today, published);
    if (elapsed < 0 || (todayOnly && elapsed !== 0)) return [];
    const last = history[p.id];
    const checked = last?.publishedAt === p.publishedAt ? last.day : null;
    if (checked && checked >= today) return [];
    // A later successful check covers missed checkpoints. Prioritize new articles.
    const milestone = [14, 7, 3, 0].find(n => elapsed >= n);
    const pending = !checked || checked < shift(published, milestone);
    const followUp = last?.verdict !== "PASS" || (last.googleCanonical && last.googleCanonical !== articleUrl(p.id));
    if (!pending && age(today, checked) < (followUp ? 7 : 30)) return [];
    return [{ ...p, priority: elapsed <= 14 && pending ? 0 : pending ? 1 : 2, checked: checked ?? "" }];
  }).sort((a, b) => a.priority - b.priority || a.checked.localeCompare(b.checked)
    || b.publishedAt.localeCompare(a.publishedAt) || a.id.localeCompare(b.id));
}

export const plain = value => String(value ?? "").replace(/[\r\n\t]/g, " ")
  .replace(/[<>|\[\]*_`\\]/g, ch => "&#" + ch.charCodeAt(0) + ";");
const page = (url, titles) => "[" + plain(titles.get(url) || url.split("/").at(-1)) + "](" + url + ")";
const percent = x => (x * 100).toFixed(2) + "%";
const metric = r => r ? [r.clicks, r.impressions, percent(r.ctr), r.position.toFixed(1)].join(" | ") : "— | — | — | —";
const byViews = (a, b) => b.impressions - a.impressions;
const trafficHeader = "| クリック | 表示 | CTR | 平均掲載順位 |";
const align = "| ---: | ---: | ---: | ---: |";
const total = rows => {
  const impressions = rows.reduce((s, r) => s + r.impressions, 0);
  const clicks = rows.reduce((s, r) => s + r.clicks, 0);
  return impressions ? { impressions, clicks, ctr: clicks / impressions,
    position: rows.reduce((s, r) => s + r.position * r.impressions, 0) / impressions } : null;
};
export function summarize({ current, previous, pairs }) {
  const old = new Map(previous.map(r => [r.keys[0], r]));
  const near = current.filter(r => r.position > 10 && r.position <= 20 && r.impressions >= 10).sort(byViews);
  const low = current.filter(r => r.position <= 10 && r.impressions >= 50 && r.ctr < 0.02).sort(byViews);
  const falling = current.flatMap(r => {
    const prior = old.get(r.keys[0]);
    return prior && Math.min(prior.impressions, r.impressions) >= 10 && r.position - prior.position >= 3
      ? [{ ...r, prior: prior.position, drop: r.position - prior.position }] : [];
  }).sort((a, b) => b.drop - a.drop);
  const terms = new Map();
  for (const row of pairs) {
    const q = row.keys[1];
    if (!terms.has(q)) terms.set(q, []);
    terms.get(q).push(row);
  }
  const overlaps = Array.from(terms, ([query, rows]) => ({ query, rows: rows.filter(r => r.impressions >= 5).sort(byViews) }))
    .filter(g => new Set(g.rows.map(r => r.keys[0])).size > 1).sort((a, b) => byViews(a.rows[0], b.rows[0]));
  return { totals: total(current), previousTotals: total(previous), near, low, falling, overlaps };
}

export function performanceReport(data, posts) {
  const { range: r, current, previous, queries, pairs, site } = data;
  const titles = new Map(posts.map(p => [articleUrl(p.id), p.title]));
  const s = summarize(data);
  const out = ["# つみほんブログ　" + ({ daily: "直近28日", weekly: "週間", monthly: "月間" })[r.kind]
    + (r.partial ? "（速報）" : ""), "", site + " のウェブ検索。日付は米国太平洋時間。公開済み記事のURL形式で絞り込み。",
    "集計には検索結果に表示された当時の記事を含みます。匿名化や取得件数の制約があり、検索語ごとの合計は記事別の合計と一致しない場合があります。", "",
    "| 期間 " + trafficHeader, "| --- " + align,
    "| " + r.start + "〜" + r.end + " | " + metric(s.totals) + " |",
    "| " + r.previousStart + "〜" + r.previousEnd + " | " + metric(s.previousTotals) + " |",
    "", "「—」は集計行なし。順位は期間中の平均で、数値が小さいほど上位です。"];
  const section = (heading, rows, format) => {
    out.push("", "## " + heading, "");
    if (!rows.length) out.push("該当データなし");
    else out.push(...rows.slice(0, 10).map(format));
  };
  const link = row => page(row.keys[0], titles);
  const show = row => "- " + link(row) + "　" + row.impressions + "回表示、平均" + row.position.toFixed(1) + "位、CTR " + percent(row.ctr);
  section("検索意図を補いたい記事（10位超〜20位、表示10回以上）", s.near, show);
  section("タイトルと検索語を照らす候補（10位以内、表示50回以上、CTR 2%未満）", s.low, show);
  section("平均掲載順位が3以上低下（両期間とも表示10回以上）", s.falling,
    x => show(x) + "、前期は" + x.prior.toFixed(1) + "位");
  section("同じ検索語で複数ページが表示された例（各5回以上、競合かは要確認）", s.overlaps,
    g => "- " + plain(g.query) + "　" + g.rows.slice(0, 4).map(link).join("、"));
  section("企画の手がかり（検索語ごとの表示と該当記事）", [...pairs].sort(byViews),
    x => "- 「" + plain(x.keys[1]) + "」 " + show(x).slice(2));
  for (const [name, list, label] of [["検索語", queries, x => plain(x.keys[0])], ["記事", current, link]]) {
    out.push("", "## " + name + "別の実績", "");
    if (!list.length) { out.push("集計行なし"); continue; }
    out.push("| " + name + " " + trafficHeader, "| --- " + align);
    for (const row of [...list].sort(byViews).slice(0, name === "記事" ? list.length : 50))
      out.push("| " + label(row) + " | " + metric(row) + " |");
  }
  const seen = new Set(current.map(x => x.keys[0]));
  out.push("", "現公開記事のうち検索実績の行がないものは " + posts.filter(p => !seen.has(articleUrl(p.id))).length
    + " 件。検索実績がないだけでは、インデックス未登録かどうかは分かりません。");
  return out.join("\n") + "\n";
}

export function indexReport(posts, history, today) {
  const counts = new Map(), rows = [], stale = [];
  for (const p of posts) {
    const url = articleUrl(p.id);
    const v = history[p.id]?.publishedAt === p.publishedAt ? history[p.id] : undefined;
    const label = indexLabel(v);
    counts.set(label, (counts.get(label) ?? 0) + 1);
    const mismatch = v?.googleCanonical && v.googleCanonical !== url;
    if (v && ((age(today, day(p.publishedAt)) >= 14 && v.verdict !== "PASS") || mismatch))
      stale.push("- [" + plain(p.title) + "](" + url + ")　" + plain(v.coverageState || label) + (mismatch ? "　正規URLの相違" : ""));
    rows.push("| " + ["[" + plain(p.title) + "](" + url + ")", day(p.publishedAt), v?.day, label,
      v?.coverageState, v?.lastCrawlTime, v?.googleCanonical].map((x, i) => i ? plain(x || "—") : x).join(" | ") + " |");
  }
  return ["# Googleインデックス検査　" + today, "", "公開 " + posts.length + " 件。各記事の直近の検査結果。",
    [...counts].map(([k, n]) => k + " " + n + "件").join("、"), "",
    "## 公開14日以降も登録未確認、または正規URLが異なる記事", "", ...(stale.length ? stale : ["該当なし"]), "",
    "| 記事 | 公開日 | 検査日 | 判定 | Googleの説明 | 最終クロール | Googleの正規URL |",
    "| --- | --- | --- | --- | --- | --- | --- |", ...rows, ""].join("\n");
}
