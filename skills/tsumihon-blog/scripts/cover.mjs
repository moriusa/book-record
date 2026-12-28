import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const escapeAttribute = value => value.replaceAll("&", "&amp;")
  .replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function checkIsbn(isbn) {
  if (!/^97[89]\d{10}$/.test(isbn) ||
      [...isbn].reduce((sum, digit, i) => sum + Number(digit) * (i % 2 ? 3 : 1), 0) % 10 !== 0) {
    throw new Error("書籍のISBN-13を確認してください。");
  }
}

export function amazonBookLink(isbn, volume = "この本") {
  checkIsbn(isbn);
  const tag = process.env.AMAZON_ASSOCIATE_TAG?.trim();
  if (!/^[a-z0-9_-]+-22$/i.test(tag ?? "")) {
    throw new Error("apps/web/.env.local の AMAZON_ASSOCIATE_TAG を確認してください。");
  }
  if (!/^(?:この本|[上中下]巻|第[1-9]\d*巻)$/.test(volume)) {
    throw new Error("巻の表記は「上巻」「下巻」「第1巻」などを指定してください。");
  }
  const params = new URLSearchParams({ i: "stripbooks", k: isbn, tag });
  return `<p><a href="https://www.amazon.co.jp/s?${escapeAttribute(params.toString())}">Amazonで${volume}を探す（PR）</a></p>`;
}

export function coverHtml(isbn, title, mediaUrl, originalWidth, originalHeight) {
  checkIsbn(isbn);
  if (!title?.trim()) throw new Error("書名を指定してください。");
  const url = URL.parse(mediaUrl);
  if (url?.origin !== "https://images.microcms-assets.io" ||
      url.username || url.password || !/^\/assets\/[^/]+\/[^/]+\/[^/]+$/.test(url.pathname)) {
    throw new Error("microCMSメディアの画像URLを指定してください。");
  }
  const [w, h] = [Number(originalWidth), Number(originalHeight)];
  if (![w, h].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw new Error("元画像の幅と高さを正の整数で指定してください。");
  }
  const height = 320;
  const width = Math.round(w * height / h);
  if (!width) throw new Error("元画像の縦横比を確認してください。");
  url.search = `w=${width}&h=${height}`;
  url.hash = "";
  const alt = escapeAttribute(`『${title.trim()}』の書影`);
  return `<figure><a href="https://tsumihon.com/books/${isbn}"><img src="${escapeAttribute(url.href)}" alt="${alt}" width="${width}" height="${height}"></a></figure>`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (args[0] === "--link-only" && [2, 3].includes(args.length)) {
      console.log(amazonBookLink(args[1], args[2]));
    } else if ([5, 6].includes(args.length)) {
      console.log(coverHtml(...args.slice(0, 5)) + amazonBookLink(args[0], args[5]));
    } else {
      throw new Error("引数は ISBN13 書名 画像URL 元の幅 元の高さ [巻] または --link-only ISBN13 [巻] です。");
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
