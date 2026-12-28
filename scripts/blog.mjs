import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual as equal } from "node:util";
import { blogApi, configuration } from "./blog-api.mjs";

const script = fileURLToPath(import.meta.url);
const root = dirname(dirname(script));
const categories = [
  "積読・本棚管理", "読書記録", "読書術・習慣", "おすすめ本・書評",
  "本・文学の知識", "読書ツール", "読書と暮らし", "つみほんについて",
];
const usage = `node scripts/blog.mjs
  doctor                    接続と管理APIの確認（書き込みなし）
  list [検索語]             記事一覧
  read <記事ID>             サイト用のキーで記事を取得
  new <作業名>              新規原稿を作成
  edit <記事ID> <作業名>    下書きを優先して取得、原本を保存
  diff <作業名>             検証と差分表示（送信なし）
  save <作業名>             microCMSに下書きとして一度だけ保存
カテゴリ  ${categories.join(" / ")}`;

const json = value => JSON.stringify(value, null, 2) + "\n";
const load = path => readFileSync(path, "utf8").replace(/^\uFEFF/, "");
const write = (path, value) => writeFileSync(path, value, { flag: "wx", mode: 0o600 });
function readJson(path) {
  try {
    return JSON.parse(load(path));
  } catch {
    throw new Error(`${path} を UTF-8 の JSON として読み取れません。`);
  }
}

function validateBody(html, original = "") {
  if (!/<[a-z][^>]*>/i.test(html) || !html.replace(/<[^>]*>/g, "").trim()) {
    throw new Error("body.html に本文を HTML で書いてください。");
  }
  if (/<\s*(?:script|style|iframe|object|embed|form|svg|link|meta|base)\b|<[^>]*\son\w+\s*=|(?:href|src)\s*=\s*["']?\s*(?:javascript|data|vbscript):/i.test(html)) {
    throw new Error("本文にスクリプトなどの不適切な要素があります。");
  }
  const markers = html.match(/【Amazon】/gi) ?? [];
  const cards = [...html.matchAll(/<p>\s*【Amazon】([^<>]+)<\/p>/gi)];
  if (cards.length !== markers.length || cards.some(([, value]) => {
    const parts = value.split("｜");
    return parts.length < 3 || parts.length > 4 ||
      parts.some(part => !part.replaceAll("&nbsp;", " ").trim());
  })) {
    throw new Error("商品紹介は独立した段落に【Amazon】商品名｜分類｜紹介文｜検索語の形式で書いてください。検索語は省略できます。");
  }
  // Preserve unrelated code blocks and older articles until migration is published.
  const protectedParts = /<pre\b[^>]*>[\s\S]*?<\/pre>|https?:\/\/(?:[\w-]+\.)*rakuten\.co\.jp\/[^\s"'<>]+/gi;
  const counts = new Map();
  for (const part of html.match(protectedParts) ?? []) {
    counts.set(part, (counts.get(part) ?? 0) + 1);
  }
  for (const part of original.match(protectedParts) ?? []) {
    if (!counts.get(part)) throw new Error("既存のコードブロックまたは楽天リンクが変わっています。");
    counts.set(part, counts.get(part) - 1);
  }
}

function changes(before, after, isNew) {
  const allowed = ["title", "description", "category", "body"];
  const fields = {};
  for (const name of Object.keys(after)) {
    if (!allowed.includes(name)) throw new Error(`未対応の項目 ${name}`);
    const value = after[name];
    if (equal(before[name], value)) continue;
    if (name === "category") {
      if (!Array.isArray(value) || !value.length || !value.every(v => categories.includes(v))) {
        throw new Error(`category にはカテゴリ名の配列を指定してください。${categories.join(" / ")}`);
      }
    } else if (typeof value !== "string" || !value.trim()) {
      throw new Error(`${name} が空です。`);
    }
    if (name === "body") validateBody(value, before.body);
    fields[name] = value;
  }
  for (const name of allowed) {
    if (!Object.hasOwn(after, name) && (isNew || Object.hasOwn(before, name))) {
      throw new Error(`${name} がありません。`);
    }
  }
  return fields;
}

function view({ body = "", ...meta }) {
  return json(meta) + body.replace(/(<\/(?:p|h[1-6]|li|figure|pre|table|blockquote)>)(?=<)/gi, "$1\n") + "\n";
}

function diff(dir, before, after) {
  const files = ["before.txt", "after.txt"];
  [before, after].forEach((value, i) => writeFileSync(join(dir, files[i]), view(value), { mode: 0o600 }));
  const result = spawnSync("git", ["diff", "--no-index", "--no-ext-diff", "--no-textconv", "--", ...files],
    { cwd: dir, encoding: "utf8", maxBuffer: 8 * 1024 * 1024, windowsHide: true });
  if (![0, 1].includes(result.status)) throw new Error("差分を表示できません。Git を確認してください。");
  return result.stdout;
}

export async function run(args, api = blogApi(configuration(root)), work = join(root, ".blog")) {
  const [command, arg, task] = args;
  if (!command || command === "--help") return usage;
  if (command === "list" && args.length <= 2) {
    const posts = await api.list();
    return posts.filter(p => !arg || [p.id, p.title, p.description, ...(p.category ?? [])].join(" ").includes(arg));
  }
  if (command === "doctor" && args.length === 1) {
    const posts = await api.list();
    const info = { count: posts.length, editor: "未設定", write: "未実施" };
    try {
      api.requireEditor();
      if (posts.length) await api.state(posts[0].id);
      info.editor = posts.length ? "管理API接続済み" : "記事なし、管理API未確認";
    } catch (error) {
      info.editor = error.message;
    }
    return info;
  }
  if (command === "read" && args.length === 2) return api.read(arg);

  if (!["new", "edit", "diff", "save"].includes(command) || args.length !== (command === "edit" ? 3 : 2)) {
    throw new Error(usage);
  }
  const name = task ?? arg;
  if (!/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(name)) throw new Error("作業名は英数字で始め、英数字・_・- を使ってください。");
  const dir = join(work, name);
  const file = path => join(dir, path);
  if (command === "new" || command === "edit") {
    if (existsSync(dir)) throw new Error("作業名が使用済みです。別の名前を選んでください。");
    const source = command === "edit" ? await api.checkout(arg) : { id: null, status: "NEW", article: {} };
    const { body = "", ...meta } = source.article;
    mkdirSync(work, { recursive: true, mode: 0o700 });
    mkdirSync(dir, { mode: 0o700 });
    write(file("original.json"), json({ domain: api.domain, ...source }));
    write(file("article.json"), json(source.id ? meta : { title: "", description: "", category: [] }));
    write(file("body.html"), body);
    return { dir, status: source.status, title: meta.title };
  }

  const base = readJson(file("original.json"));
  const meta = readJson(file("article.json"));
  if (!meta || typeof meta !== "object" || Array.isArray(meta) || "body" in meta) {
    throw new Error("article.json には記事のメタデータだけを指定してください。");
  }
  const article = { ...meta, body: load(file("body.html")) };
  const fields = changes(base.article, article, base.id === null);
  if (!Object.keys(fields).length) throw new Error("変更がありません。");
  if (command === "diff") {
    const target = base.id ?? "新規";
    return `対象 ${target} (${base.status})  変更項目 ${Object.keys(fields).join(", ")}\n${diff(dir, base.article, article)}`;
  }
  if (base.domain !== api.domain) throw new Error("取得元のサービスと一致しません。");
  const pending = file("pending.json");
  if (existsSync(file("saved.json")) || existsSync(pending)) {
    throw new Error("送信済みまたは結果未確認です。再送せず管理画面を確認してください。");
  }

  api.requireEditor();
  if (base.id !== null) {
    const current = await api.checkout(base.id);
    const expected = base.status === "UNVERIFIED" ? "PUBLISH" : base.status;
    if (current.status !== expected || current.updatedAt !== base.updatedAt ||
        !equal(current.article, base.article)) {
      throw new Error("取得後に記事が変わったか、別の下書きがあります。新しい作業名で edit し直してください。");
    }
  }

  // Reserve the submission before the network call, including across concurrent processes.
  write(pending, json({ sentAt: new Date().toISOString(), fields }));
  if (existsSync(file("saved.json"))) {
    unlinkSync(pending);
    throw new Error("この作業はすでに送信済みです。");
  }
  let id;
  try {
    id = await api.save(base.id, fields);
  } catch (error) {
    if ([400, 401, 403, 404, 413, 422, 429].includes(error.status)) {
      unlinkSync(pending);
      throw error;
    }
    throw new Error(`${error.message} 保存結果不明。再送せず管理画面を確認してください。`);
  }
  const receipt = { id, status: "draft", fields: Object.keys(fields), savedAt: new Date().toISOString() };
  write(file("saved.json"), json(receipt));
  unlinkSync(pending);
  return receipt;
}

if (process.argv[1] && resolve(process.argv[1]) === script) {
  try {
    const result = await run(process.argv.slice(2));
    console.log(typeof result === "string" ? result : json(result));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
