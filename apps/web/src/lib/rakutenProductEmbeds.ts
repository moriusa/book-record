const linkHost = "hb.afl.rakuten.co.jp";
// Rakuten's affiliate image URL can redirect to either product image host.
const imageHosts = [
  "hbb.afl.rakuten.co.jp",
  "thumbnail.image.rakuten.co.jp",
  "image.rakuten.co.jp",
];
const linkAttributes = new Set(["href", "target", "rel", "style"]);
const imageAttributes = new Set([
  "src",
  "alt",
  "title",
  "style",
  "width",
  "height",
  "border",
]);
const namedEntities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
};

function decodeEntities(html: string) {
  return html.replace(
    /&(#(?:x[0-9a-f]+|[0-9]+)|amp|lt|gt|quot|apos|nbsp);/gi,
    (entity, key: string) => {
      if (!key.startsWith("#"))
        return namedEntities[key.toLowerCase()] ?? entity;

      const value = key.slice(1);
      const point = /^x/i.test(value)
        ? Number.parseInt(value.slice(1), 16)
        : Number(value);
      return point > 0 && point <= 0x10ffff
        ? String.fromCodePoint(point)
        : entity;
    },
  );
}

function readAttributes(raw: string, allowed: Set<string>) {
  const attributes = new Map<string, string>();
  let offset = 0;
  const attribute = /\s+([a-z][a-z0-9:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  for (const match of raw.matchAll(attribute)) {
    const name = match[1].toLowerCase();
    if (match.index !== offset || attributes.has(name) || !allowed.has(name)) {
      return null;
    }
    attributes.set(name, decodeEntities(match[2] ?? match[3]));
    offset += match[0].length;
  }
  return /^\s*\/?\s*$/.test(raw.slice(offset)) ? attributes : null;
}

function getHttpsUrl(value: string | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port
      ? url
      : null;
  } catch {
    return null;
  }
}

function getRakutenProduct(source: string) {
  const markup = source.match(
    /^(?:<!--[\s\S]*?-->\s*)*<a\b((?:[^"'<>]|"[^"]*"|'[^']*')*)>\s*<img\b((?:[^"'<>]|"[^"]*"|'[^']*')*)>\s*<\/a\s*>(?:\s*<!--[\s\S]*?-->)*$/i,
  );
  if (!markup) return null;

  const link = readAttributes(markup[1], linkAttributes);
  const image = readAttributes(markup[2], imageAttributes);
  const href = link?.get("href");
  const linkUrl = getHttpsUrl(href);
  const imageUrl = getHttpsUrl(image?.get("src"));
  if (
    !href ||
    !linkUrl ||
    linkUrl.hostname !== linkHost ||
    !/^\/(?:ichiba|hgc|hgb)\//.test(linkUrl.pathname) ||
    link?.get("target") !== "_blank" ||
    !imageUrl ||
    !imageHosts.includes(imageUrl.hostname)
  ) {
    return null;
  }

  const size = imageUrl.searchParams
    .get("s")
    ?.match(/^(64|80|128|240|300|400)x\1$/);
  return {
    source,
    href,
    destination: linkUrl.searchParams.get("pc"),
    imageSize: size ? Number(size[1]) : undefined,
  };
}

function escapeAttribute(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function renderFrame(source: string, imageSize?: number) {
  const imageOrigins = imageHosts.map((host) => `https://${host}`).join(" ");
  const document = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${imageOrigins}; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<style>body{margin:0;overflow:hidden;font-family:system-ui,sans-serif}#rakuten-product-content{display:flow-root;width:max-content}</style>
</head><body><div id="rakuten-product-content">${source}</div></body></html>`;
  const frameSize = imageSize ? imageSize + 4 : undefined;
  return `<div class="blog-rakuten-embed-scroll" role="region" aria-label="楽天の商品紹介" tabindex="0">
    <iframe title="楽天の商品紹介" loading="lazy" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" srcdoc="${escapeAttribute(document)}" height="${frameSize ?? 360}"${frameSize ? ` width="${frameSize}"` : ""}></iframe>
  </div>`;
}

function renderImageEmbed(
  {
    source,
    href,
    imageSize,
  }: NonNullable<ReturnType<typeof getRakutenProduct>>,
  viewport?: "wide" | "narrow",
) {
  return `<div class="blog-rakuten-embed-row${viewport ? ` blog-rakuten-embed-row--${viewport}` : ""}">
    ${renderFrame(source, imageSize)}
    <a class="blog-rakuten-embed-link" href="${escapeAttribute(href)}" target="_blank" rel="nofollow sponsored noopener">楽天市場で見る <span aria-hidden="true">↗</span></a>
  </div>
  `;
}

export function renderRakutenProductEmbeds(html: string) {
  const codeBlocks =
    /<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi;
  return html.replace(codeBlocks, (block, encoded: string) => {
    const source = decodeEntities(encoded.replace(/<br\s*\/?>/gi, "\n")).trim();
    const snippets = source.split(/(?<=<\/a>)\s*(?=<a\b)/i);
    if (snippets.length === 2) {
      const products = snippets.map(getRakutenProduct);
      const wide = products.find((product) => product?.imageSize === 400);
      const narrow = products.find(
        (product) => product?.imageSize === 300 || product?.imageSize === 240,
      );
      if (wide?.destination && wide.destination === narrow?.destination) {
        return `<div class="blog-rakuten-embed blog-rakuten-embed--image">${renderImageEmbed(wide, "wide")}${renderImageEmbed(narrow, "narrow")}</div>`;
      }
      return block;
    }

    const product = getRakutenProduct(source);
    if (!product) return block;
    return `<div class="blog-rakuten-embed blog-rakuten-embed--image">${renderImageEmbed(product)}</div>`;
  });
}
