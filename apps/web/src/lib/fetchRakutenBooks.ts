"use server";

import { needsTitleFallback } from "../../../../packages/shared/catalog.mjs";
import { fetcher } from "./fetcher";
import { HttpRequestError } from "./queryRetry";

export type RakutenBookItem = {
  affiliateUrl: string;
  author: string;
  authorKana: string;
  availability: string;
  booksGenreId: string;
  chirayomiUrl: string;
  contents: string;
  discountPrice: number;
  discountRate: number;
  isbn: string;
  itemCaption: string;
  itemPrice: number;
  itemUrl: string;
  largeImageUrl: string;
  limitedFlag: number;
  listPrice: number;
  mediumImageUrl: string;
  postageFlag: number;
  publisherName: string;
  reviewAverage: string;
  reviewCount: number;
  salesDate: string;
  seriesName: string;
  seriesNameKana: string;
  size: string;
  smallImageUrl: string;
  subTitle: string;
  subTitleKana: string;
  title: string;
  titleKana: string;
};

export type RakutenBooksResponse = {
  Items: RakutenBookItem[];
  count: number;
  page: number;
  first: number;
  hits: number;
  last: number;
  carrier: number;
  pageCount: number;
};

export type RakutenBookSearchParams = {
  title?: string;
  isbn?: string;
  author?: string;
  publisherName?: string;
  page?: number;
};

const RAKUTEN_BOOKS_BOOK_SEARCH_URL =
  "https://openapi.rakuten.co.jp/services/api/BooksBook/Search/20170404";
const RAKUTEN_BOOKS_TOTAL_SEARCH_URL =
  "https://openapi.rakuten.co.jp/services/api/BooksTotal/Search/20170404";
const REGISTERED_SITE_URL = "https://tsumihon.com";

const fetchRakutenApi = (
  url: string,
  params: URLSearchParams,
  retryBookLookup: boolean,
) =>
  fetcher<RakutenBooksResponse>(
    `${url}?${params}`,
    {
      headers: {
        Origin: REGISTERED_SITE_URL,
        Referer: REGISTERED_SITE_URL,
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    },
    { retryBookLookup },
  );

export const fetchRakutenBooks = async ({
  title,
  isbn,
  author,
  publisherName,
  page,
}: RakutenBookSearchParams): Promise<RakutenBooksResponse> => {
  const RAKUTEN_APP_ID = process.env.RAKUTEN_APPLICATION_ID;
  const RAKUTEN_ACCESS_KEY = process.env.RAKUTEN_ACCESS_KEY;
  const itemLen = 30;
  if (!RAKUTEN_APP_ID || !RAKUTEN_ACCESS_KEY) {
    throw new Error("楽天APIの環境変数が設定されていません");
  }
  const params = new URLSearchParams({
    applicationId: RAKUTEN_APP_ID,
    accessKey: RAKUTEN_ACCESS_KEY,
    hits: String(itemLen),
    formatVersion: "2",
    sort: "sales",
  });

  if (title) {
    params.set("title", title);
  }

  if (isbn) {
    params.set("isbn", isbn);
  }

  if (author) {
    params.set("author", author);
  }

  if (publisherName) {
    params.set("publisherName", publisherName);
  }

  if (page) {
    params.set("page", String(page));
  }
  const res: RakutenBooksResponse = await fetchRakutenApi(
    RAKUTEN_BOOKS_BOOK_SEARCH_URL,
    params,
    Boolean(isbn),
  );

  const fallbackKeyword = title ?? isbn ?? author;

  // 詳細検索のインデックスに未反映の新刊・予約本を補完する。
  // Total Search API はタイトル・ISBN・著者名を keyword として受け取れる。
  if (
    !fallbackKeyword ||
    (res.count > 0 && !(title && needsTitleFallback(title, res.Items)))
  ) {
    return res;
  }

  const fallbackParams = new URLSearchParams({
    applicationId: RAKUTEN_APP_ID,
    accessKey: RAKUTEN_ACCESS_KEY,
    keyword: fallbackKeyword,
    hits: String(itemLen),
    formatVersion: "2",
    sort: "sales",
    outOfStockFlag: "1",
  });

  if (page) {
    fallbackParams.set("page", String(page));
  }

  return fetchRakutenApi(
    RAKUTEN_BOOKS_TOTAL_SEARCH_URL,
    fallbackParams,
    Boolean(isbn),
  );
};

// Errors thrown across a Server Action boundary lose their HTTP status.
// Forward only retry metadata, never the upstream URL, key, body or message.
export async function searchBookPage(params: RakutenBookSearchParams) {
  try {
    return { ok: true, data: await fetchRakutenBooks(params) } as const;
  } catch (error) {
    if (!(error instanceof HttpRequestError)) throw error;
    return {
      ok: false,
      status: error.status,
      retryAfterMs: error.retryAfterMs,
    } as const;
  }
}
