import { sign } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseEnv } from "node:util";
import { setTimeout as sleep } from "node:timers/promises";

const tokenUrl = "https://oauth2.googleapis.com/token";
const base = "https://www.googleapis.com/webmasters/v3/sites";
const inspectUrl = "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect";
const properties = ["sc-domain:tsumihon.com", "https://tsumihon.com/", "https://tsumihon.com/blog/"];
export const articleUrl = id => "https://tsumihon.com/blog/" + id;
export const articlePattern = "^https://tsumihon\\.com/blog/[a-zA-Z0-9_-]+$";

export function credentials(root, env = process.env) {
  const file = path => existsSync(path) ? parseEnv(readFileSync(path, "utf8")) : {};
  const cfg = { ...file(join(root, "apps/web/.env.local")), ...file(join(root, ".env.blog.local")), ...env };
  const override = cfg.GSC_CLIENT_EMAIL || cfg.GSC_PRIVATE_KEY;
  const email = override ? cfg.GSC_CLIENT_EMAIL : cfg.GA4_CLIENT_EMAIL;
  const key = override ? cfg.GSC_PRIVATE_KEY : cfg.GA4_PRIVATE_KEY;
  const project = email?.match(/^[a-z0-9-]+@([a-z0-9-]+)\.iam\.gserviceaccount\.com$/)?.[1];
  if (!project || !key) throw new Error("Googleサービスアカウントのメールと秘密鍵の設定を確認してください。");
  if (cfg.GSC_SITE_URL && !properties.includes(cfg.GSC_SITE_URL)) throw new Error("GSC_SITE_URL がつみほんブログの対象外です。");
  return { email, key: key.replace(/\\n/g, "\n"), project, site: cfg.GSC_SITE_URL };
}

export function chooseSite(entries, site) {
  const allowed = new Set(entries.filter(e =>
    ["siteOwner", "siteFullUser", "siteRestrictedUser"].includes(e.permissionLevel)
  ).map(e => e.siteUrl));
  const result = (site ? [site] : properties).find(s => properties.includes(s) && allowed.has(s));
  if (!result) throw new Error("つみほんの確認済みプロパティへのアクセス権がありません。Search Consoleのユーザーと権限を確認してください。");
  return result;
}

function assertion({ email, key }) {
  const encode = obj => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const iat = Math.floor(Date.now() / 1000);
  const data = [encode({ alg: "RS256", typ: "JWT" }), encode({
    iss: email, aud: tokenUrl, iat, exp: iat + 600,
    scope: "https://www.googleapis.com/auth/webmasters.readonly",
  })].join(".");
  try {
    return data + "." + sign("RSA-SHA256", Buffer.from(data), key).toString("base64url");
  } catch {
    throw new Error("Googleの秘密鍵の形式を確認してください。");
  }
}

export async function connect(cfg, request = fetch) {
  // Never log the authorization header, JWT, raw API errors or other properties.
  async function call(label, url, options) {
    for (let attempt = 0; ; attempt++) {
      let res, json;
      try {
        res = await request(url, { ...options, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(20000) });
        json = await res.json();
      } catch {
        if (attempt < 2) { await sleep(1200 * (attempt + 1)); continue; }
        throw new Error(label + " に接続できないか、応答が不正です。");
      }
      if (res.ok) return json;
      if (res.status >= 500 && attempt < 2) { await sleep(1200 * (attempt + 1)); continue; }
      let error = "HTTP " + res.status;
      if (json?.error?.details?.some(d => d.reason === "SERVICE_DISABLED") ||
          json?.error?.errors?.some(d => d.reason === "accessNotConfigured")) {
        error += " Google CloudでGoogle Search Console APIを有効にしてください。";
      } else if (url === tokenUrl || res.status === 401) {
        error += " Googleの認証設定と端末の時刻を確認してください。";
      } else if (res.status === 429 || /quota|rateLimit/i.test(json?.error?.errors?.[0]?.reason ?? "")) {
        error += " APIの利用上限に達しました。";
      } else if (res.status === 403) error += " プロパティの権限とAPIの有効化を確認してください。";
      throw new Error(label + " " + error);
    }
  }
  const token = await call("Google認証", tokenUrl, {
    method: "POST", body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: assertion(cfg),
    }),
  });
  if (!token?.access_token) throw new Error("Google認証の応答を確認できません。");
  const headers = { Authorization: "Bearer " + token.access_token, "Content-Type": "application/json" };
  const sites = await call("Search Console", base, { headers });
  const site = chooseSite(sites.siteEntry ?? [], cfg.site);
  const post = (label, url, body) => call(label, url, { method: "POST", headers, body: JSON.stringify(body) });
  return {
    site,
    async analytics(startDate, endDate, dimensions, dataState = "final") {
      const rows = [];
      let incomplete;
      const rowLimit = 25000;
      for (;;) {
        const data = await post("検索実績", base + "/" + encodeURIComponent(site) + "/searchAnalytics/query", {
          startDate, endDate, dimensions, type: "web", dataState, aggregationType: "byPage",
          dimensionFilterGroups: [{ filters: [{ dimension: "page", operator: "includingRegex", expression: articlePattern }] }],
          startRow: rows.length, rowLimit,
        });
        incomplete ??= data.metadata?.first_incomplete_date ?? data.metadata?.firstIncompleteDate;
        if (!data.rows?.length) break;
        rows.push(...data.rows);
        if (data.rows.length < rowLimit) break;
      }
      return { rows, incomplete };
    },
    async inspect(id) {
      if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error("記事IDが不正です。");
      const result = await post("URL検査", inspectUrl, {
        inspectionUrl: articleUrl(id), siteUrl: site, languageCode: "ja-JP",
      });
      const index = result?.inspectionResult?.indexStatusResult;
      if (!index || typeof index !== "object") throw new Error("URL検査の登録情報が取得できませんでした。");
      return index;
    },
  };
}
