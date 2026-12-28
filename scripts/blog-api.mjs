import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseEnv } from "node:util";

function envFile(path) {
  return existsSync(path) ? parseEnv(readFileSync(path, "utf8")) : {};
}

export function configuration(root) {
  const web = envFile(join(root, "apps/web/.env.local"));
  const local = envFile(join(root, ".env.blog.local"));
  return {
    domain: process.env.MICROCMS_SERVICE_DOMAIN || web.MICROCMS_SERVICE_DOMAIN,
    reader: process.env.MICROCMS_API_KEY || web.MICROCMS_API_KEY,
    editor: process.env.MICROCMS_BLOG_EDITOR_KEY || local.MICROCMS_BLOG_EDITOR_KEY,
  };
}

export function checkId(id) {
  if (typeof id !== "string" || !/^[a-z0-9_-]+$/i.test(id)) {
    throw new Error("記事IDには英数字・ハイフン・アンダースコアを指定してください。");
  }
  return id;
}

export function blogApi({ domain, reader, editor }, request = fetch) {
  function requireEditor() {
    if (!editor) throw new Error("ルートの .env.blog.local に MICROCMS_BLOG_EDITOR_KEY を設定してください。");
  }

  async function call(path, { management = false, draft = false, method = "GET", body } = {}) {
    if (!domain || !/^[a-z0-9][a-z0-9-]*$/i.test(domain)) {
      throw new Error("MICROCMS_SERVICE_DOMAIN を確認してください。");
    }
    const key = (management || draft || method !== "GET") ? editor : (reader || editor);
    if (!key) throw new Error("microCMS の API キーが未設定です。");
    const host = management ? "microcms-management.io" : "microcms.io";
    const label = management ? "管理API コンテンツの取得 (一覧・詳細)" : `blog ${method}`;
    let response;
    try {
      response = await request(`https://${domain}.${host}/api/v1/${path}`, {
        method, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(20000),
        headers: { "X-MICROCMS-API-KEY": key, ...(body && { "Content-Type": "application/json" }) },
        body: body && JSON.stringify(body),
      });
    } catch {
      // A draftKey can be part of the URL. Never print request errors or response bodies.
      throw new Error(`${label} に接続できませんでした。`);
    }
    if (!response.ok) {
      let reason = "";
      if ([401, 403].includes(response.status)) {
        reason = "キーの権限を確認してください。";
      } else if (response.status === 400) {
        // microCMS can report a forbidden method as HTTP 400.
        const detail = await response.json().catch(() => null);
        reason = (detail?.message ?? detail?.error) === `${method} is forbidden.`
          ? `APIキーの blog の個別権限で ${method} を有効にしてください。`
          : "項目・カテゴリ・HTMLを確認してください。";
      }
      const error = new Error(`${label} HTTP ${response.status}。${reason}`);
      error.status = response.status;
      throw error;
    }
    try {
      return await response.json();
    } catch {
      throw new Error(`${label} の応答を読み取れませんでした。`);
    }
  }

  async function list() {
    const posts = [];
    let total;
    do {
      const page = await call(`blog?limit=100&offset=${posts.length}&fields=id,title,description,category,updatedAt,publishedAt&orders=-createdAt`);
      total ??= page.totalCount;
      if (!Number.isInteger(total) || total !== page.totalCount || !Array.isArray(page.contents) ||
          (!page.contents.length && posts.length < total)) {
        throw new Error("記事一覧の取得が途中で変化しました。再取得してください。");
      }
      posts.push(...page.contents);
    } while (posts.length < total);
    if (new Set(posts.map(p => p.id)).size !== total) throw new Error("記事一覧のIDが重複しています。");
    return posts;
  }

  async function read(id, draftKey) {
    const query = draftKey ? `?${new URLSearchParams({ draftKey })}` : "";
    const post = await call(`blog/${checkId(id)}${query}`, { draft: Boolean(draftKey) });
    if (post.id !== id || typeof post.body !== "string" || !post.updatedAt) {
      throw new Error("記事のID・本文・更新日時を確認できません。");
    }
    const article = {};
    for (const field of ["title", "description", "category", "body"]) {
      if (Object.hasOwn(post, field)) article[field] = post[field];
    }
    return { id, updatedAt: post.updatedAt, article };
  }

  async function state(id) {
    requireEditor();
    const meta = await call(`contents/blog/${checkId(id)}`, { management: true });
    const status = Array.isArray(meta.status) ? meta.status.join(",") : null;
    if (meta.id !== id || !meta.updatedAt || !["PUBLISH", "DRAFT", "PUBLISH_AND_DRAFT"].includes(status) ||
        meta.reservationTime?.publishTime || meta.reservationTime?.stopTime) {
      throw new Error("公開終了・予約中・状態不明の記事です。管理画面で確認してください。");
    }
    if (status !== "PUBLISH" && !meta.draftKey) throw new Error("既存の下書きキーを確認できません。");
    return { status, updatedAt: meta.updatedAt, key: status === "PUBLISH" ? undefined : meta.draftKey };
  }

  async function checkout(id) {
    if (!editor) return { ...await read(id), status: "UNVERIFIED" };
    const meta = await state(id);
    const post = await read(id, meta.key);
    if (post.updatedAt !== meta.updatedAt) throw new Error("更新日時が一致しません。時間をおいて再取得してください。");
    return { ...post, status: meta.status };
  }

  async function save(id, fields) {
    requireEditor();
    const path = id === null ? "blog" : `blog/${checkId(id)}`;
    const result = await call(`${path}?status=draft`, { method: id === null ? "POST" : "PATCH", body: fields });
    if (id !== null && id !== result.id) throw new Error("保存応答の記事IDが一致しません。");
    return checkId(result.id);
  }

  return { domain, list, read, checkout, state, save, requireEditor };
}
