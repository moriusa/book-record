// Run from the repo after a web build: node scripts/product-preview/build.mjs
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { articles } from "./samples.mjs";
import { art } from "./art.mjs";
import { makeCats } from "./cats.mjs";

const web = new URL(process.argv[2] || "../../apps/web/", import.meta.url);
const { parse } = createRequire(web)("next/dist/compiled/node-html-parser");
const read = (file, base = import.meta.url) => readFileSync(new URL(file, base), "utf8");
const stylesheets = new Set();
const cats = makeCats(parse(read("public/blog/kiosk-cats.svg", web)).querySelector("svg"));

const arrow = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M4 4h8v8"/></svg>';
const escape = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

function product([type, brand, name, description], index, catIndex) {
  return `<div class="sample" data-index="${index}">
    <section class="offer" aria-label="商品紹介">
      <div class="picture" aria-hidden="true">
        <div class="print">${art(type)}</div>
        <div class="mascot" style="--cat-position:${cats.position(catIndex)}"></div>
        <div class="icon">${art(type, true)}</div>
        <div class="stub"><span>夜汽車の売店</span><i style="--pose:${index%6*20}%"></i><small>NO. ${String(index+1).padStart(2,"0")}</small></div>
      </div>
      <div class="details">
        <div class="maker">${escape(brand)}<span>PR</span></div>
        <strong class="item">${name.split(" ").map(word => `<span>${escape(word)}</span>`).join(" ")}</strong>
        <div class="copy">${escape(description)}</div>
      </div>
      <div class="stores">
        <button type="button" class="amazon">Amazonで探す${arrow}</button>
      </div>
    </section>
  </div>`;
}

function snapshot({ id, products }, articleIndex) {
  const doc = parse(read(`.next/server/app/blog/${id}.html`, web));
  for (const link of doc.querySelectorAll('link[rel="stylesheet"]')) {
    stylesheets.add(link.getAttribute("href").replace(/^\/_next\//, ".next/"));
  }
  const main = doc.querySelector("main");
  const slots = main.querySelectorAll("#blog-article-content .blog-product");
  if (slots.length !== products.length) throw Error(`Check sample order for ${id}: ${slots.length} embeds`);
  slots.forEach((el, i) => el.replaceWith(product(products[i], i, articleIndex * 3 + i)));
  // Keep the real article, chapter navigation and surrounding layout, without ads or Next runtime.
  main.querySelectorAll('section[aria-label="広告"],iframe,script,form,.journal-invite,object,embed').forEach(el => el.remove());
  for (const link of main.querySelectorAll("a")) {
    if (!link.getAttribute("href")?.startsWith("#")) link.setAttribute("href", "#preview-only");
  }
  const mobile = main.querySelector(".toc-mobile");
  const desktop = main.querySelector(".toc-desktop");
  if (mobile && desktop) {
    mobile.querySelector("ol").innerHTML = desktop.querySelector("ol").innerHTML;
    mobile.querySelector(".toc-toggle")?.remove();
  }
  return main.outerHTML;
}

const pages = articles.map((article, i) => ({ label: article.label, html: snapshot(article, i) }));
// Inline local artwork so the preview works as a file without a running server.
const css = [...stylesheets].map(path => read(path, web)).concat(read("offers.css")).join("\n")
  .replace(/@import\s*[^;]+;/g, "")
  .replace(/url\(["']?\/(blog|endpaper|masthead)\/([\w-]+\.svg)(#[\w-]+)?["']?\)/g, (_, dir, file, hash = "") => {
    const data = Buffer.from(read(`public/${dir}/${file}`, web)).toString("base64");
    return `url("data:image/svg+xml;base64,${data}${hash}")`;
  });
const catStyle = `.mascot {background-image:url("${cats.image}")}`;
const payload = JSON.stringify({ css: css + catStyle, pages }).replaceAll("<", "\\u003c");
const html = read("viewer.html").replace("/* SNAPSHOTS */", () => payload);
const out = new URL("../../.blog/product-preview/", import.meta.url);
mkdirSync(out, { recursive: true });
writeFileSync(new URL("index.html", out), html);
console.log(fileURLToPath(new URL("index.html", out)));
