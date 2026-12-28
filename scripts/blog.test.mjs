import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { blogApi } from "./blog-api.mjs";
import { run } from "./blog.mjs";

const meta = { title: "夜の本棚", category: ["読書と暮らし"], description: "夜に読む本の選び方" };
const post = { ...meta, body: "<p>原文</p>", id: "test-id", updatedAt: "2026-01-01T00:00:00Z" };
const state = { id: post.id, status: ["PUBLISH"], updatedAt: post.updatedAt };
const keys = { domain: "example", reader: "reader", editor: "editor" };

function setup(t, responses = [], config = keys) {
  const work = mkdtempSync(join(tmpdir(), "tsumihon-"));
  t.after(() => rmSync(work, { recursive: true, force: true }));
  const calls = [];
  const api = blogApi(config, async (url, options) => {
    calls.push({ url, ...options });
    const next = responses.shift();
    if (next instanceof Error) throw next;
    if (!next) throw new Error("unexpected call");
    return next instanceof Response ? next : Response.json(next);
  });
  const cmd = (...args) => run(args, api, work);
  const path = name => join(work, "task", name);
  const put = (name, value) => writeFileSync(path(name), value);
  const get = name => readFileSync(path(name), "utf8");
  async function create() {
    await cmd("new", "task");
    put("article.json", JSON.stringify(meta));
    put("body.html", post.body);
  }
  return { calls, cmd, get, put, path, create };
}

test("新規作成と差分はオフライン。明示的な保存だけが下書きPOSTを一度送る", async t => {
  const { cmd, calls, create, get } = setup(t, [{ id: "new-1" }]);
  await create();
  assert.match(await cmd("diff", "task"), /\+<p>原文/);
  assert.equal(calls.length, 0);
  await cmd("save", "task");
  assert.equal(calls[0].url, "https://example.microcms.io/api/v1/blog?status=draft");
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].headers["X-MICROCMS-API-KEY"], "editor");
  assert.deepEqual(JSON.parse(calls[0].body), { ...meta, body: post.body });
  assert.equal(JSON.parse(get("saved.json")).id, "new-1");
  await assert.rejects(cmd("save", "task"), /再送/);
  assert.equal(calls.length, 1);
});

test("公開版をバックアップし、差分だけを下書きPATCHで送る", async t => {
  const { cmd, calls, get, put } = setup(t, [state, post, state, post, { id: post.id }]);
  await cmd("edit", post.id, "task");
  assert.equal(JSON.parse(get("original.json")).article.body, post.body);
  await assert.rejects(cmd("save", "task"), /変更がありません/);
  put("article.json", JSON.stringify({ ...meta, title: "新しい見出し" }));
  await cmd("save", "task");
  assert.equal(calls[0].url, "https://example.microcms-management.io/api/v1/contents/blog/test-id");
  assert.equal(calls.at(-1).url, "https://example.microcms.io/api/v1/blog/test-id?status=draft");
  assert.equal(calls.at(-1).method, "PATCH");
  assert.deepEqual(JSON.parse(calls.at(-1).body), { title: "新しい見出し" });
});

for (const status of ["DRAFT", "PUBLISH_AND_DRAFT"]) {
  test(`${status} は下書きを優先し、キーをファイルに残さない`, async t => {
    const draft = { ...state, status: [status], draftKey: "private+draft" };
    const { cmd, calls, get, put } = setup(t, [draft, post, draft, post, { id: post.id }]);
    await cmd("edit", post.id, "task");
    assert.match(calls[1].url, /draftKey=private%2Bdraft/);
    assert.equal(calls[1].headers["X-MICROCMS-API-KEY"], "editor");
    assert.doesNotMatch(get("original.json"), /private|draftKey|editor/);
    put("body.html", "<p>追記</p>");
    await cmd("save", "task");
    assert.deepEqual(JSON.parse(calls.at(-1).body), { body: "<p>追記</p>" });
  });
}

test("更新日が同じでも原稿が違えば保存しない", async t => {
  const { cmd, calls, put } = setup(t, [state, post, state, { ...post, body: "<p>別編集</p>" }]);
  await cmd("edit", post.id, "task");
  put("body.html", "<p>追記</p>");
  await assert.rejects(cmd("save", "task"), /取得後/);
  assert.ok(calls.every(c => c.method === "GET"));
});

test("管理APIの権限不足、予約中、公開終了、下書きキーなしで書き込まない", async t => {
  for (const response of [new Response("secret", { status: 403 }),
    { ...state, reservationTime: { publishTime: "2027-01-01" } },
    { ...state, status: ["CLOSED"] }, { ...state, status: ["DRAFT"] }]) {
    const { cmd, calls } = setup(t, [response]);
    await assert.rejects(cmd("edit", post.id, "task"), /403|予約中|下書きキー/);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].method, "GET");
  }
});

test("編集キーなしではローカル編集のみ。サイト用キーで書き込まない", async t => {
  const { cmd, put, calls } = setup(t, [post], { ...keys, editor: "" });
  assert.equal((await cmd("edit", post.id, "task")).status, "UNVERIFIED");
  put("body.html", "<p>追記</p>");
  await assert.rejects(cmd("save", "task"), /MICROCMS_BLOG_EDITOR_KEY/);
  assert.equal(calls.length, 1);
});

test("入力の検査、作業名の衝突防止、対象URLの固定", async t => {
  const { cmd, calls, create, put } = setup(t);
  await assert.rejects(cmd("new", "../outside"), /作業名/);
  await assert.rejects(cmd("edit", "x?status=publish", "task"), /記事ID/);
  await create();
  await assert.rejects(cmd("new", "task"), /使用済み/);
  put("body.html", "<p onclick='alert(1)'>本文</p>");
  await assert.rejects(cmd("save", "task"), /不適切/);
  put("body.html", post.body);
  put("article.json", JSON.stringify({ ...meta, publishedAt: "2026" }));
  await assert.rejects(cmd("save", "task"), /未対応/);
  put("article.json", JSON.stringify({ ...meta, category: ["bookshelf"] }));
  await assert.rejects(cmd("save", "task"), /カテゴリ/);
  assert.equal(calls.length, 0);
});

test("Amazon商品カードは通常の一段落に3項目または4項目で書く", async t => {
  const { cmd, create, put } = setup(t);
  await create();
  for (const marker of ["【Amazon】ペン｜筆記具", "【Amazon】ペン｜｜説明", "【Amazon】ペン｜筆記具｜説明｜", "<b>【Amazon】ペン｜筆記具｜説明</b>"]) {
    put("body.html", "<p>" + marker + "</p>");
    await assert.rejects(cmd("diff", "task"), /商品紹介/);
  }
  put("body.html", "<p>【Amazon】ペン｜筆記具｜説明</p><p>【Amazon】ノート｜文具｜説明｜読書ノート</p>");
  assert.match(await cmd("diff", "task"), /読書ノート/);
});

test("楽天コードを失った本文は保存しない", async t => {
  const product = "<pre><code>&lt;a href=...&gt;</code></pre>";
  const { cmd, put } = setup(t, [state, { ...post, body: post.body + product }]);
  await cmd("edit", post.id, "task");
  put("body.html", "<p>更新</p>");
  await assert.rejects(cmd("save", "task"), /楽天/);
  put("body.html", "<p>更新</p>" + product);
  assert.match(await cmd("diff", "task"), /更新/);
});

test("同じ楽天URLの一部だけの置き換えや重複分の削除を検知する", async t => {
  const url = "https://hb.afl.rakuten.co.jp/item/1";
  const link = `<a href="${url}">商品</a>`;
  const { cmd, put } = setup(t, [state, { ...post, body: link + link }]);
  await cmd("edit", post.id, "task");
  for (const body of [link, link + link.replace(url, url + "other/")]) {
    put("body.html", body);
    await assert.rejects(cmd("diff", "task"), /楽天/);
  }
});

test("編集キーの追加後も公開版で既存の下書きを上書きしない", async t => {
  const draft = { ...state, status: ["PUBLISH_AND_DRAFT"], draftKey: "key" };
  const { cmd, put, path } = setup(t, [post], { ...keys, editor: "" });
  await cmd("edit", post.id, "task");
  put("body.html", "<p>追記</p>");
  const replies = [draft, post];
  const api = blogApi(keys, async (_, options) => {
    assert.equal(options.method, "GET");
    return Response.json(replies.shift());
  });
  await assert.rejects(run(["save", "task"], api, path("..")), /別の下書き/);
  assert.equal(replies.length, 0);
});

test("タイムアウト時はエラー中の秘密を伏せ、再送を防ぐ", async t => {
  const { cmd, calls, create, path } = setup(t, [new Error("secret")]);
  await create();
  await assert.rejects(cmd("save", "task"), e => !e.message.includes("secret") && /結果不明/.test(e.message));
  assert.ok(existsSync(path("pending.json")));
  await assert.rejects(cmd("save", "task"), /再送/);
  assert.equal(calls.length, 1);
});

test("明確な拒否は権限を修正してから再実行できる", async t => {
  const { cmd, create, path } = setup(t, [new Response("secret", { status: 403 }), { id: "new" }]);
  await create();
  await assert.rejects(cmd("save", "task"), /403/);
  assert.ok(!existsSync(path("pending.json")));
  assert.equal((await cmd("save", "task")).id, "new");
});

test("PATCH権限不足の400と入力エラーの400を区別し、応答本文を表示しない", async t => {
  const responses = [
    Response.json({ message: "PATCH is forbidden." }, { status: 400 }),
    Response.json({ message: "invalid field: secret" }, { status: 400 }),
  ];
  const api = blogApi(keys, async () => responses.shift());
  await assert.rejects(api.save(post.id, meta), /400.*個別権限.*PATCH/);
  await assert.rejects(api.save(post.id, meta), error =>
    /400.*項目/.test(error.message) && !error.message.includes("secret"));
});

test("一覧を全ページ取得して検索する", async t => {
  const { cmd, calls } = setup(t, [
    { totalCount: 2, contents: [post] },
    { totalCount: 2, contents: [{ ...post, id: "next", title: "朝の本棚" }] },
  ]);
  assert.deepEqual((await cmd("list", "朝")).map(p => p.id), ["next"]);
  assert.match(calls[1].url, /offset=1/);
});
