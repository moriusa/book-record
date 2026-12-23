import { getAmazonProductSearchUrl } from "./getAmazonBookUrl";

// The editor stores the product as plain text in a standalone paragraph.
// Never take HTML, a destination URL or an affiliate tag from the marker.
function decodeText(text: string) {
  return text
    .replaceAll("&nbsp;", " ")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .trim();
}

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function renderAmazonProducts(body: string) {
  let count = 0;
  // During rollout an old published revision may still contain escaped ads.
  // Suppress these blocks instead of displaying their HTML to readers.
  const html = body.replace(
    /<pre\b[^>]*>[\s\S]*?<\/pre>|<p>\s*【Amazon】([^<>]+)<\/p>/gi,
    (block, text?: string) => {
      if (!text) {
        return /&lt;a\s[^]*?https:\/\/hb\.afl\.rakuten\.co\.jp\//i.test(block)
          ? ""
          : block;
      }
      const fields = text.split("｜").map(decodeText);
      if (fields.length < 3 || fields.length > 4 || fields.some((v) => !v)) {
        return block;
      }
      const [name, category, copy, keyword = name] = fields;
      const href = escapeHtml(getAmazonProductSearchUrl(keyword));
      const title = escapeHtml(name);
      const position = ((count++ % 10) * 100) / 9;
      return `<div class="blog-product">
        <section class="product-card" aria-label="${title}の商品紹介">
          <div class="product-cat" aria-hidden="true" style="--cat-position:${position}%"></div>
          <div class="product-info">
            <div class="product-category">${escapeHtml(category)}<span>PR</span></div>
            <strong class="product-name">${title}</strong>
            <div class="product-copy">${escapeHtml(copy)}</div>
          </div>
          <a class="product-link product-amazon" href="${href}" target="_blank" rel="sponsored nofollow noopener" aria-label="${title}をAmazonで探す（新しいタブで開く）">
            Amazonで探す
            <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M4 4h8v8"/></svg>
          </a>
        </section>
      </div>`;
    },
  );
  return { html, count };
}
