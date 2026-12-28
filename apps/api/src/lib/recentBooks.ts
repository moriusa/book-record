import { AsyncLocalStorage } from "node:async_hooks";
import { channel } from "node:diagnostics_channel";
import { setTimeout as delay } from "node:timers/promises";
import { XMLParser } from "fast-xml-parser";
import { normalizeRakutenBookGenres } from "./rakutenBookGenres.js";

export type RecentBook = {
  isbn: string;
  title: string;
  author: string;
  imageUrl: string;
  releaseDate: string;
  approximate: boolean;
  booksGenreId?: string | null;
  discoveredOn?: string;
};

// NDC prefixes (NDL SRU matches them from the start of the classification).
export const recentBookGenres = {
  all: [],
  fiction: ["913.6", "933.7", "943.7", "953.7"],
  manga: ["726.1"],
  practical: ["33", "59", "007", "159"],
} as const;
export type RecentBookGenre = keyof typeof recentBookGenres;
export type RecentBookClassification =
  (typeof recentBookGenres)[RecentBookGenre][number];
export const recentBooksDisplayCount = 8;

export function recentBookClassification(
  genre: RecentBookGenre,
  today: string,
  offset = 0,
) {
  const classifications = recentBookGenres[genre];
  const day = Math.floor(Date.parse(today) / 86_400_000);
  return classifications.length
    ? classifications[(day + offset) % classifications.length]
    : undefined;
}

const parser = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: false,
  isArray: (name) =>
    ["record", "dcndl:BibResource", "dcterms:identifier"].includes(name),
});
const normalizeIsbn = (isbn: string) => isbn.replace(/[-\s]/g, "");
const isoDate = (date: Date) => date.toISOString().slice(0, 10);

export function recentBookWindow(now = new Date(), days = 30) {
  const date = new Date(now.getTime() + 9 * 3_600_000);
  const today = isoDate(date);
  date.setUTCDate(date.getUTCDate() - (days - 1));
  return { today, from: isoDate(date) };
}

export function parseReleaseDate(value: string) {
  const match = /^(\d{4})年(\d{1,2})月(\d{1,2})日(頃)?$/.exec(value.trim());
  if (!match) return null;
  const date = [
    match[1],
    match[2].padStart(2, "0"),
    match[3].padStart(2, "0"),
  ].join("-");
  const parsed = new Date(date);
  return Number.isFinite(parsed.getTime()) && isoDate(parsed) === date
    ? { releaseDate: date, approximate: Boolean(match[4]) }
    : null;
}

type Bibliography = {
  "dcndl:materialType"?: { "@_rdf:resource"?: string };
  "dcterms:identifier"?: { "@_rdf:datatype"?: string; "#text"?: string }[];
};

function getBookIsbn(recordData: unknown) {
  if (typeof recordData !== "string") return null;
  const records: Bibliography[] =
    parser.parse(recordData)["rdf:RDF"]?.["dcndl:BibResource"] ?? [];
  for (const record of records) {
    if (
      record["dcndl:materialType"]?.["@_rdf:resource"] !==
      "http://ndl.go.jp/ndltype/Book"
    )
      continue;
    const identifier = record["dcterms:identifier"]?.find(
      (item) => item["@_rdf:datatype"] === "http://ndl.go.jp/dcndl/terms/ISBN",
    );
    const isbn = normalizeIsbn(identifier?.["#text"] ?? "");
    if (/^97[89]\d{10}$/.test(isbn)) return isbn;
  }
  return null;
}

const ndlOrigin = "https://ndlsearch.ndl.go.jp";
const ndlTimeoutMs = 30_000;
const ndlRetryableStatuses = new Set([408, 429, 500, 502, 503, 504]);
type NdlRequestTiming = { startedAt: number; sentAfterMs?: number };
const ndlTimingScope = new AsyncLocalStorage<NdlRequestTiming>();
const ndlRequestTimings = new WeakMap<object, NdlRequestTiming>();

channel("undici:request:create").subscribe((message) => {
  const timing = ndlTimingScope.getStore();
  const { request } = message as { request: { origin: string } };
  if (timing && request.origin === ndlOrigin) {
    ndlRequestTimings.set(request, timing);
  }
});

channel("undici:client:sendHeaders").subscribe((message) => {
  const { request } = message as { request: object };
  const timing = ndlRequestTimings.get(request);
  if (timing)
    timing.sentAfterMs ??= Math.round(performance.now() - timing.startedAt);
});

class NdlRequestError extends Error {
  constructor(
    message: string,
    readonly status: number | undefined,
    readonly retryAfterMs: number | undefined,
    cause: unknown,
  ) {
    super(message, { cause });
  }
}

function retryAfterMs(value: string | null | undefined) {
  if (!value) return undefined;
  const milliseconds = /^\d+$/.test(value)
    ? Number(value) * 1000
    : Date.parse(value) - Date.now();
  return Number.isFinite(milliseconds) ? Math.max(0, milliseconds) : undefined;
}

type NdlPage = { total: number; isbns: (string | null)[] };

async function fetchNdlPage(
  from: string,
  until: string,
  start: number,
  deadline: number,
  classification?: string,
): Promise<NdlPage> {
  try {
    return await requestNdlPage(from, until, start, deadline, classification);
  } catch (error) {
    if (!(error instanceof NdlRequestError)) throw error;
    if (error.status !== undefined && !ndlRetryableStatuses.has(error.status)) {
      throw error;
    }

    const minimumWait = error.status === 429 ? 8_000 : 3_000;
    const waitMs =
      Math.max(minimumWait, error.retryAfterMs ?? 0) +
      Math.floor(Math.random() * 1000);
    // Skip the in-process retry if the requested wait exceeds this run's budget.
    if (waitMs + 10_000 > deadline - Date.now()) throw error;
    console.info("Recent books: retrying NDL page", {
      classification,
      startRecord: start,
      status: error.status,
      waitMs,
    });
    await delay(waitMs);
    return requestNdlPage(from, until, start, deadline, classification);
  }
}

async function requestNdlPage(
  from: string,
  until: string,
  start: number,
  deadline: number,
  classification?: string,
): Promise<NdlPage> {
  const range = `dpid="iss-ndl-opac-inprocess" and from="${from}" and until="${until}"`;
  const query = classification ? `${range} and ndc="${classification}"` : range;
  const url =
    `${ndlOrigin}/api/sru` +
    "?operation=searchRetrieve&version=1.2&recordSchema=dcndl&recordPacking=string" +
    `&maximumRecords=30&startRecord=${start}&query=${encodeURIComponent(query)}`;
  const timeoutMs = Math.min(ndlTimeoutMs, deadline - Date.now());
  if (timeoutMs <= 0) throw new Error("NDL search time budget exhausted");

  const timing: NdlRequestTiming = { startedAt: performance.now() };
  const logContext = {
    from,
    until,
    classification,
    startRecord: start,
    timeoutMs,
  };
  let headersAfterMs: number | undefined;
  let response: Response | undefined;
  let body: string;
  try {
    response = await ndlTimingScope.run(timing, () =>
      fetch(url, { signal: AbortSignal.timeout(timeoutMs) }),
    );
    headersAfterMs = Math.round(performance.now() - timing.startedAt);
    if (!response.ok) {
      void response.body?.cancel().catch(() => {});
      throw new Error(`NDL search failed: ${response.status}`);
    }
    body = await response.text();
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    console.warn("Recent books: NDL request failed", {
      ...logContext,
      elapsedMs: Math.round(performance.now() - timing.startedAt),
      sentAfterMs: timing.sentAfterMs,
      headersAfterMs,
      status: response?.status,
      retryAfter: response?.headers.get("retry-after"),
      trackId: response?.headers.get("x-track-id"),
      errorName: error instanceof Error ? error.name : undefined,
      causeCode:
        cause && typeof cause === "object" && "code" in cause
          ? cause.code
          : undefined,
    });
    const status = response && !response.ok ? response.status : undefined;
    let reason: number | string = status ?? "network error";
    if (
      status === undefined &&
      error instanceof Error &&
      error.name === "TimeoutError"
    ) {
      reason =
        headersAfterMs === undefined
          ? "response headers timed out"
          : "response body timed out";
    }
    throw new NdlRequestError(
      `NDL search failed: ${reason}`,
      status,
      retryAfterMs(response?.headers.get("retry-after")),
      error,
    );
  }
  const result = parser.parse(body).searchRetrieveResponse;
  const total = Number(result?.numberOfRecords);
  if (result?.diagnostics || !Number.isSafeInteger(total) || total < 0) {
    throw new Error("NDL search did not return a valid SRU result");
  }
  const records: { recordData: unknown }[] = result.records?.record ?? [];
  if (total >= start && !records.length)
    throw new Error("NDL returned an empty page");
  console.info("Recent books: NDL page received", {
    ...logContext,
    sentAfterMs: timing.sentAfterMs,
    headersAfterMs,
    elapsedMs: Math.round(performance.now() - timing.startedAt),
    status: response.status,
    trackId: response.headers.get("x-track-id"),
    records: records.length,
  });
  return {
    total,
    isbns: records.map((record) => getBookIsbn(record.recordData)),
  };
}

type RakutenBook = {
  publisherName?: string;
  seriesName?: string;
  itemCaption?: string;
  size?: string;
  isbn: string;
  title: string;
  author?: string;
  largeImageUrl?: string;
  salesDate?: string;
  availability?: string;
  booksGenreId?: string;
};

export function recentBookFromRakuten(
  item: RakutenBook,
  from: string,
  today: string,
): RecentBook | null {
  const isbn = normalizeIsbn(item.isbn ?? "");
  const release = parseReleaseDate(item.salesDate ?? "");
  if (
    !/^97[89]\d{10}$/.test(isbn) ||
    !item.title ||
    String(item.availability) === "5" ||
    !item.largeImageUrl?.startsWith("https://thumbnail.image.rakuten.co.jp/") ||
    !release ||
    release.releaseDate < from ||
    release.releaseDate > today
  )
    return null;

  return {
    isbn,
    title: item.title,
    author: item.author ?? "",
    imageUrl: item.largeImageUrl,
    booksGenreId: normalizeRakutenBookGenres(item.booksGenreId),
    ...release,
  };
}

export const rakutenRecentBooksRequestIntervalMs = 1350;

export class RakutenBookSearchError extends Error {
  constructor(readonly status?: number) {
    super(`Rakuten book search failed: ${status ?? "network error"}`);
  }
}

export async function searchRakutenBooks(
  query: Record<string, string>,
  mode: "recent" | "search" | "fallback" = "recent",
) {
  const { RAKUTEN_APPLICATION_ID: appId, RAKUTEN_ACCESS_KEY: accessKey } =
    process.env;
  if (!appId || !accessKey) throw new Error("Rakuten credentials are missing");
  const params = new URLSearchParams({
    ...query,
    applicationId: appId,
    formatVersion: "2",
    ...(mode === "search" ? {} : { outOfStockFlag: "1" }),
  });
  const response = await fetch(
    `https://openapi.rakuten.co.jp/services/api/${mode === "fallback" ? "BooksTotal" : "BooksBook"}/Search/20170404?${params}`,
    {
      headers: {
        accessKey,
        Origin: "https://tsumihon.com",
        Referer: "https://tsumihon.com",
      },
      signal: AbortSignal.timeout(mode === "recent" ? 5_000 : 3_500),
    },
  ).catch(() => null);
  if (!response?.ok) {
    void response?.body?.cancel().catch(() => {});
    throw new RakutenBookSearchError(response?.status);
  }
  const data = (await response.json().catch(() => null)) as {
    Items?: RakutenBook[];
    count?: number;
    pageCount?: number;
  } | null;
  if (!Array.isArray(data?.Items))
    throw new Error("Rakuten returned an invalid book list");
  return { items: data.Items, pageCount: data.pageCount, count: data.count };
}

export async function collectRecentBooks(
  previous: RecentBook[],
  start: number,
  now = new Date(),
  classification?: RecentBookClassification,
  needsMore = false,
  searchDays = 30,
) {
  const { from, today } = recentBookWindow(now, searchDays);
  const { from: retainFrom } = recentBookWindow(now, 60);
  const current = previous.filter(
    (book) => book.releaseDate >= retainFrom && book.releaseDate <= today,
  );
  const items = new Map(current.map((book) => [book.isbn, book]));
  const filling =
    needsMore ||
    current.filter((book) => book.releaseDate >= from).length <
      recentBooksDisplayCount;
  const maxLookups = filling ? 32 : 12;
  const maxPages = filling ? 3 : 1;
  const deadline = Date.now() + 85_000;
  let page = await fetchNdlPage(from, today, start, deadline, classification);
  if (start > page.total && start > 1) {
    start = 1;
    page = await fetchNdlPage(from, today, start, deadline, classification);
  }

  let processed = 0;
  let lookups = 0;
  let next = start;
  let pages = 1;
  let completed = true;
  // Revisit legacy candidates without a genre as the normal cursor reaches them.
  const seen = new Set(
    current
      .filter((book) => book.booksGenreId !== undefined)
      .map((book) => book.isbn),
  );
  scan: while (page.isbns.length) {
    for (const isbn of page.isbns) {
      if (Date.now() >= deadline) break scan;
      if (!isbn || seen.has(isbn)) {
        processed++;
        next++;
        continue;
      }
      if (lookups === maxLookups) break scan;
      if (lookups > 0) await delay(rakutenRecentBooksRequestIntervalMs);
      let data: Awaited<ReturnType<typeof searchRakutenBooks>>;
      try {
        data = await searchRakutenBooks({ isbn });
      } catch (error) {
        if (!(error instanceof RakutenBookSearchError)) throw error;
        console.warn("Recent books: Rakuten lookup failed", error.message);
        if (processed === 0) throw error;
        completed = false;
        break scan;
      }
      const item = data.items.find(
        (book) => normalizeIsbn(book.isbn ?? "") === isbn,
      );
      const book = item && recentBookFromRakuten(item, from, today);
      if (book) {
        const discoveredOn = items.has(isbn)
          ? items.get(isbn)?.discoveredOn
          : today;
        items.set(isbn, { ...book, discoveredOn });
      }
      seen.add(isbn);
      lookups++;
      processed++;
      next++;
    }
    if (
      next > page.total ||
      lookups >= maxLookups ||
      pages >= maxPages ||
      Date.now() >= deadline
    )
      break;
    try {
      page = await fetchNdlPage(from, today, next, deadline, classification);
      pages++;
    } catch (error) {
      console.warn(
        "Recent books: could not continue NDL search",
        String(error),
      );
      completed = false;
      break;
    }
  }
  return {
    completed,
    books: [...items.values()]
      .sort(
        (a, b) =>
          b.releaseDate.localeCompare(a.releaseDate) ||
          a.isbn.localeCompare(b.isbn),
      )
      .slice(0, 300),
    nextRecord: next > page.total ? 1 : next,
    refreshedOn: today,
  };
}
