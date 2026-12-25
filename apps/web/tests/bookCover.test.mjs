import assert from "node:assert/strict";
import test from "node:test";
import { getBookCover, largerBookCover } from "../src/lib/bookCover.ts";

const cabinet = "https://thumbnail.image.rakuten.co.jp/@0_mall/book/cabinet";
const cover = `${cabinet}/1597/9784815641597_1_10.jpg`;

test("larger covers preserve the book path, other parameters and fragment", () => {
  assert.equal(
    largerBookCover(`${cover}?_ex=200x200`, 480),
    `${cover}?_ex=480x480`,
  );
  assert.equal(
    largerBookCover(`${cover}?a=1&_ex=200x200&b=2#front`, 720),
    `${cover}?a=1&_ex=720x720&b=2#front`,
  );
});

test("only smaller square limits on Rakuten thumbnails are replaced", () => {
  for (const url of [
    cover,
    `${cover}?_ex=600x600`,
    `${cover}?_ex=200x300`,
    `${cover}?_ex=200x200crop`,
    `${cover}#?_ex=200x200`,
    `${cover}?_ex=200x200&other=x, y`,
    "https://thumbnail.image.rakuten.co.jp.example.com/img.jpg?_ex=200x200",
    "https://example.org/img.jpg?_ex=200x200",
  ]) {
    assert.equal(largerBookCover(url, 480), url);
  }
});

test("missing covers and Rakuten placeholders use the title fallback", () => {
  for (const url of [
    null,
    "  ",
    `${cabinet}/noimage.gif`,
    `${cabinet}/noimage_1.jpg?_ex=200x200`,
  ]) {
    assert.equal(getBookCover(url), undefined);
  }
  assert.equal(getBookCover(` ${cover} `), cover);
});
