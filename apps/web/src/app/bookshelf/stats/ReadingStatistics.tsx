"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import ReadingLoader from "@/components/ui/ReadingLoader";
import { LoadError } from "@/components/ui/Recovery";
import { getBookAuthorLabel } from "@/lib/getBookAuthorLabel";
import { getBookHref } from "@/lib/getBookHref";
import {
  summarizeBookshelf,
  summarizeReadingRatings,
  summarizeReadingYear,
} from "@/lib/readingStatistics";
import type { Book, BookStatus } from "@/types/book";
import { useGetBooks } from "../hooks/useGetBooks";

const shelfStatuses = [
  { key: "WANT_TO_READ", label: "読みたい", color: "#a6b7c4" },
  { key: "READING", label: "読んでいる", color: "#8776a1" },
  { key: "COMPLETED", label: "読み終わった", color: "#587968" },
  { key: "ON_HOLD", label: "積読", color: "#d6b77d" },
] satisfies { key: BookStatus; label: string; color: string }[];

const panelClass =
  "min-w-0 rounded-xl border border-[#344941]/12 bg-[#faf9f5] p-4 sm:p-6";
const headingClass =
  "font-serif-jp text-xl leading-snug font-bold text-[#293630] sm:text-[22px]";
const sectionHeaderClass = "border-b border-[#344941]/15 pb-2.5";
const emptyClass = "mt-3 text-sm leading-6 text-[#526158]";
const booksPerPage = 8;
const pageButtonClass =
  "min-h-11 rounded-md border border-[#344941]/15 px-3 text-xs font-medium text-[#43584e] enabled:hover:bg-[#eeece5] disabled:opacity-50";
const dateLabel = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  timeZone: "Asia/Tokyo",
});

function getShelfPieBackground(
  counts: Record<BookStatus, number>,
  total: number,
) {
  const statuses = shelfStatuses.filter(({ key }) => counts[key] > 0);
  if (statuses.length < 2) return statuses[0]?.color;

  let offset = 0;
  const stops = statuses.map(({ key, color }) => {
    const start = (offset / total) * 100;
    offset += counts[key];
    const end = (offset / total) * 100;
    return `${color} ${start}% ${end}%`;
  });
  return `conic-gradient(${stops.join(", ")})`;
}

function ReadingEntry({
  book,
  showDate = true,
}: {
  book: Book;
  showDate?: boolean;
}) {
  const author = getBookAuthorLabel(book.author).trim();
  const hasAuthor = author !== "" && author !== "–";
  const completedAt = showDate ? book.completedAt : null;

  return (
    <li className="py-3">
      <Link
        href={getBookHref(book)}
        className="wrap-anywhere font-medium text-[#344941] underline decoration-[#344941]/35 underline-offset-4 hover:decoration-current"
      >
        {book.title}
      </Link>
      {(hasAuthor || completedAt) && (
        <div className="mt-1 flex items-baseline justify-between gap-3 text-xs text-[#526158]">
          {hasAuthor && <p className="min-w-0 wrap-anywhere">{author}</p>}
          {completedAt && (
            <time
              dateTime={completedAt}
              className="ml-auto shrink-0 tabular-nums"
            >
              {completedAt.replaceAll("-", "/")}
            </time>
          )}
        </div>
      )}
      {book.review?.trim() && (
        <p className="mt-2 line-clamp-2 text-sm leading-6 whitespace-pre-wrap wrap-anywhere text-[#526158]">
          {book.review}
        </p>
      )}
    </li>
  );
}

function ReadingEntries({
  books,
  showDate = true,
}: {
  books: Book[];
  showDate?: boolean;
}) {
  const [pageIndex, setPageIndex] = useState(0);
  const lastPage = Math.max(0, Math.ceil(books.length / booksPerPage) - 1);
  const page = Math.min(pageIndex, lastPage);
  const start = page * booksPerPage;
  const end = Math.min(start + booksPerPage, books.length);

  return (
    <>
      {lastPage > 0 && (
        <nav
          aria-label={
            showDate ? "読み終えた本のページ" : "読了日が未設定の本のページ"
          }
          className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1"
        >
          <p role="status" className="text-xs tabular-nums text-[#526158]">
            {books.length}冊中 {start + 1}〜{end}冊
          </p>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPageIndex(page - 1)}
              className={pageButtonClass}
            >
              前へ
            </button>
            <button
              type="button"
              disabled={page === lastPage}
              onClick={() => setPageIndex(page + 1)}
              className={pageButtonClass}
            >
              次へ
            </button>
          </div>
        </nav>
      )}
      <ul className="mt-1 divide-y divide-[#344941]/12">
        {books.slice(start, end).map((book) => (
          <ReadingEntry key={book.id} book={book} showDate={showDate} />
        ))}
      </ul>
    </>
  );
}

function ReadingRatings({ books }: { books: Book[] }) {
  const { ratings, ratedCount, averageRating } = summarizeReadingRatings(books);
  if (averageRating === null) {
    return (
      <p className={emptyClass}>この期間に評価を記録した読了本はありません。</p>
    );
  }

  return (
    <>
      <p className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-[#526158]">
        <span>平均</span>
        <span className="tabular-nums">
          <strong className="text-2xl font-semibold text-[#293630]">
            {averageRating.toFixed(1)}
          </strong>{" "}
          / 5
        </span>
        <span className="text-xs">（評価あり {ratedCount}冊）</span>
      </p>
      <dl className="mt-4 space-y-2.5 text-sm">
        {[5, 4, 3, 2, 1].map((rating) => (
          <div key={rating} className="flex items-center gap-2">
            <dt className="w-8 shrink-0 text-xs">{rating}点</dt>
            <dd className="flex min-w-0 flex-1 items-center gap-2">
              <span
                aria-hidden="true"
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e8e4db]"
              >
                <span
                  className="block h-full rounded-full bg-[#587968]"
                  style={{
                    width: `${(ratings[rating - 1] / ratedCount) * 100}%`,
                  }}
                />
              </span>
              <span className="min-w-9 shrink-0 text-right text-xs tabular-nums text-[#526158]">
                {ratings[rating - 1]}冊
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function ReadingOverview({ books }: { books: Book[] }) {
  const [currentYear] = useState(() => Number(dateLabel.format(new Date())));
  const [requestedYear, setRequestedYear] = useState(currentYear);
  const [month, setMonth] = useState<number | null>(null);
  const shelf = useMemo(
    () => summarizeBookshelf(books, currentYear),
    [books, currentYear],
  );
  const year = shelf.years.includes(requestedYear)
    ? requestedYear
    : currentYear;
  const report = useMemo(
    () => summarizeReadingYear(shelf.dated, year),
    [shelf.dated, year],
  );
  const monthPeak = Math.max(
    1,
    ...report.months.map((entries) => entries.length),
  );
  const periodBooks = month === null ? report.books : report.months[month];
  const periodLabel =
    month === null ? `${year}年全体` : `${year}年${month + 1}月`;

  return (
    <div className="mt-6 space-y-5 sm:mt-8 sm:space-y-6">
      <section aria-labelledby="shelf-overview" className={panelClass}>
        <div
          className={`${sectionHeaderClass} flex flex-wrap items-baseline justify-between gap-2`}
        >
          <h2 id="shelf-overview" className={headingClass}>
            本棚の内訳
          </h2>
          <p className="text-sm tabular-nums text-[#526158]">
            登録した本 {books.length}冊
          </p>
        </div>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:gap-8">
          <dl className="grid gap-x-5 gap-y-2 sm:grid-cols-2 sm:gap-y-4 lg:grid-cols-4">
            {shelfStatuses.map(({ key, label, color }) => (
              <div
                key={key}
                className="flex flex-wrap items-baseline justify-between gap-x-1 sm:block"
              >
                <dt className="flex items-center gap-1.5 text-xs text-[#526158] sm:text-sm">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  {label}
                </dt>
                <dd className="ml-auto text-sm leading-5 font-semibold tabular-nums sm:mt-1 sm:text-2xl sm:leading-tight">
                  {shelf.statusCounts[key]}
                  <span className="ml-0.5 text-xs font-normal sm:ml-1">冊</span>
                </dd>
              </div>
            ))}
          </dl>
          <div
            aria-hidden="true"
            className="size-23 rounded-full border border-[#344941]/12 min-[380px]:size-27 sm:size-29 lg:size-32"
            style={{
              background: getShelfPieBackground(
                shelf.statusCounts,
                books.length,
              ),
            }}
          />
        </div>
      </section>

      <section aria-labelledby="reading-timeline" className={panelClass}>
        <div
          className={`${sectionHeaderClass} flex flex-wrap items-center justify-between gap-3`}
        >
          <h2 id="reading-timeline" className={headingClass}>
            月ごとの読了
          </h2>
          <label className="flex items-center gap-2 text-xs text-[#526158]">
            対象年
            <select
              value={year}
              aria-controls="reading-period"
              onChange={(event) => {
                setRequestedYear(Number(event.target.value));
                setMonth(null);
              }}
              className="min-h-11 rounded-md border border-[#344941]/20 bg-white px-2 text-sm text-[#293630]"
            >
              {shelf.years.map((option) => (
                <option key={option} value={option}>
                  {option}年
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="mt-3 text-sm text-[#526158]">
          {year}年に読み終えた本{" "}
          <strong className="font-semibold tabular-nums text-[#293630]">
            {report.books.length}冊
          </strong>
        </p>
        <div
          role="group"
          aria-label="表示する読書記録の月"
          aria-describedby="reading-month-hint"
          className="mt-4 grid grid-cols-12 gap-0.5 sm:gap-2"
        >
          {report.months.map((entries, index) => (
            <button
              key={index}
              type="button"
              aria-label={`${index + 1}月、${entries.length}冊`}
              aria-pressed={month === index}
              aria-controls="reading-period"
              onClick={() => setMonth(month === index ? null : index)}
              className={`flex min-w-0 flex-col items-center rounded-md px-0.5 pt-1 pb-1 text-[10px] tabular-nums text-[#43584e] sm:text-xs ${month === index ? "bg-[#e2eadf] font-semibold ring-1 ring-inset ring-[#587968]" : "hover:bg-[#eeece5]"}`}
            >
              <span
                aria-hidden="true"
                className="w-full border-b border-[#344941]/20"
              >
                <span className="relative mx-auto block h-22 w-full max-w-8 sm:h-24">
                  <span className="absolute inset-x-0 bottom-0 flex flex-col items-center">
                    <span className="mb-1">{entries.length}</span>
                    <span
                      className={`w-full rounded-t-sm ${month === index ? "bg-[#344941]" : "bg-[#758f7d]"}`}
                      style={{
                        height: entries.length
                          ? Math.max(3, (entries.length / monthPeak) * 68)
                          : 0,
                      }}
                    />
                  </span>
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`mt-1 flex h-5 w-full max-w-10 items-center justify-center rounded-sm ${month === index ? "bg-[#344941] text-white" : ""}`}
              >
                {index + 1}
                <span className="hidden sm:inline">月</span>
              </span>
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p
            id="reading-month-hint"
            className="text-xs leading-5 text-[#526158]"
          >
            月を選ぶと、下の読了本と評価が切り替わります。
          </p>
          <button
            type="button"
            aria-pressed={month === null}
            aria-controls="reading-period"
            onClick={() => setMonth(null)}
            className={`mt-2 ml-auto sm:mt-0 ${pageButtonClass} ${month === null ? "border-[#587968] bg-[#e2eadf]" : "bg-white"}`}
          >
            年全体
          </button>
        </div>
      </section>

      <section
        id="reading-period"
        aria-labelledby="reading-period-title"
        className="overflow-hidden rounded-xl border border-[#dedad0] bg-[#faf9f5]"
      >
        <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[#dedad0] px-4 py-5 sm:px-6">
          <h2
            id="reading-period-title"
            className={headingClass}
            aria-live="polite"
          >
            {periodLabel}の読書記録
          </h2>
          <p className="text-sm tabular-nums text-[#43584e]">
            読了{" "}
            <strong className="font-semibold">{periodBooks.length}冊</strong>
          </p>
        </header>
        <div className="grid divide-y divide-[#e8e4db] md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:divide-x md:divide-y-0">
          <section
            aria-labelledby="reading-ratings"
            className="min-w-0 p-4 sm:p-6"
          >
            <h3 id="reading-ratings" className="font-medium">
              読了本の評価
            </h3>
            <ReadingRatings books={periodBooks} />
          </section>
          <section
            aria-labelledby="reading-entries-title"
            className="min-w-0 p-4 sm:p-6"
          >
            <h3 id="reading-entries-title" className="font-medium">
              読了本と感想
            </h3>
            {periodBooks.length ? (
              <ReadingEntries key={periodLabel} books={periodBooks} />
            ) : (
              <p className={emptyClass}>
                この期間に読了日を記録した本はありません。
              </p>
            )}
          </section>
        </div>
      </section>

      {shelf.undated.length > 0 && (
        <details className="rounded-xl border border-[#344941]/12 bg-[#faf9f5] px-4 sm:px-6">
          <summary className="cursor-pointer py-3 text-sm text-[#43584e]">
            読了日が未設定の本（全期間・{shelf.undated.length}冊）
          </summary>
          <div className="border-t border-[#344941]/12 pb-2">
            <ReadingEntries books={shelf.undated} showDate={false} />
          </div>
        </details>
      )}
    </div>
  );
}

export default function ReadingStatistics() {
  const { data: books, isPending, error, refetch } = useGetBooks();
  if (isPending) {
    return (
      <div className="mt-6">
        <ReadingLoader size="section">読書記録を読み込んでいます</ReadingLoader>
      </div>
    );
  }
  if (!books && error) {
    return (
      <LoadError onRetry={refetch}>読書記録を読み込めませんでした</LoadError>
    );
  }
  if (!books?.length) {
    return (
      <section className={`mt-6 ${panelClass}`}>
        <h2 className={headingClass}>まだ本棚に本がありません</h2>
        <p className={emptyClass}>
          本を登録して読了日や評価を残すと、ここから振り返れます。
        </p>
        <Link
          href="/books/search"
          className="mt-2 inline-flex min-h-11 items-center text-sm text-[#43584e] underline underline-offset-4"
        >
          本を探す
        </Link>
      </section>
    );
  }

  return <ReadingOverview books={books} />;
}
