export function isValidIsbn(isbn) {
  if (/^(?:978\d|979[1-9])\d{9}$/.test(isbn)) {
    const sum = Array.from(isbn).reduce(
      (total, digit, index) =>
        total + Number(digit) * (index % 2 === 0 ? 1 : 3),
      0,
    );
    return sum % 10 === 0;
  }

  if (/^\d{9}[\dX]$/i.test(isbn)) {
    const sum = Array.from(isbn.toUpperCase()).reduce(
      (total, digit, index) =>
        total + (digit === "X" ? 10 : Number(digit)) * (10 - index),
      0,
    );
    return sum % 11 === 0;
  }

  return false;
}

/**
 * 表記ゆれを吸収して比較するための文字列を作る。
 * 全角・半角、大小文字、空白、よく使われる記号の違いを無視する。
 */
export const normalizeBookSearchText = (value) =>
  value
    .normalize("NFKC")
    .toLocaleLowerCase("ja-JP")
    .replace(
      /[\s　・、】【「」『』（）()［］\[\]{}{}!！?？:】【：;；,，.。・ー-]/g,
      "",
    );

export const getBookSearchScore = (book, keyword, searchField) => {
  const normalizedKeyword = normalizeBookSearchText(keyword);
  const searchTarget =
    searchField === "title"
      ? book.title
      : searchField === "isbn"
        ? book.isbn
        : book.author;
  const normalizedSearchTarget = normalizeBookSearchText(searchTarget);

  if (!normalizedKeyword || !normalizedSearchTarget) {
    return 0;
  }

  // 完全一致も前方一致の一種として最上位にし、部分一致より常に優先する。
  if (normalizedSearchTarget === normalizedKeyword) {
    return 1_000;
  }

  if (normalizedSearchTarget.startsWith(normalizedKeyword)) {
    return 800;
  }

  return normalizedSearchTarget.includes(normalizedKeyword) ? 600 : 0;
};

// A nonzero provider count can consist entirely of unrelated titles or non-book JANs.
export function needsTitleFallback(title, items) {
  return (
    /[a-z]/i.test(title.normalize("NFKC")) &&
    !items.some(
      (item) =>
        typeof item?.title === "string" &&
        typeof item.isbn === "string" &&
        isValidIsbn(
          item.isbn.normalize("NFKC").replace(/[\s‐‑‒–—―−ー-]/g, ""),
        ) &&
        getBookSearchScore(item, title, "title") > 0,
    )
  );
}
