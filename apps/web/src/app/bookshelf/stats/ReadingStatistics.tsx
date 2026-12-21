"use client";

import { useMemo, useRef, useState } from "react";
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
import {
  RiArrowLeftLine,
  RiArrowDownLine,
  RiArrowRightSLine,
  RiArrowLeftSLine,
  RiArrowDownSLine,
  RiStarFill,
  RiQuillPenLine,
} from "react-icons/ri";
import { ShelfCover } from "@/components/ui/BookCard";
import { StatusStamp } from "@/components/ui/StatusStamp";
import "@/components/ui/shelves.css";
import { AtlasCat, Logbook, StarOrbit } from "./JournalArt";
import Observatory from "./Observatory";
import styles from "./statistics.module.css";

const shelfStatuses = [
  { key: "WANT_TO_READ", label: "読みたい", color: "#306558" },
  { key: "READING", label: "読んでいる", color: "#406481" },
  { key: "COMPLETED", label: "読み終わった", color: "#a74c32" },
  { key: "ON_HOLD", label: "積読", color: "#956d30" },
] satisfies { key: BookStatus; label: string; color: string }[];

const booksPerPage = 8;
const dateLabel = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  timeZone: "Asia/Tokyo",
});

function getShelfDial(counts: Record<BookStatus, number>, total: number) {
  let offset = 0;
  const sectors = shelfStatuses
    .filter(({ key }) => counts[key] > 0)
    .map(({ key, color }) => {
      const start = offset / total;
      offset += counts[key];
      const end = offset / total;
      return {
        key,
        middle: (start + end) / 2,
        stop: `${color} ${start * 100}% ${end * 100}%`,
      };
    });
  return {
    sectors,
    background: `conic-gradient(${sectors.map(({ stop }) => stop).join(", ")})`,
  };
}

function ShelfIndex({
  counts,
  total,
}: {
  counts: Record<BookStatus, number>;
  total: number;
}) {
  const { sectors, background } = getShelfDial(counts, total);
  return (
    <section
      id="shelf-overview"
      className={styles.index}
      aria-labelledby="index-title"
    >
      <div className={styles.atlas}>
        <div className={styles.keeper}>
          <h2 id="index-title">本棚の内訳</h2>
          <AtlasCat />
        </div>
        <div className={styles.ring} style={{ background }}>
          {sectors.map(({ key, middle }) => (
            <span
              key={key}
              aria-hidden="true"
              className={styles.pointer}
              style={{
                transform: `rotate(${middle}turn)`,
                opacity: `var(--mark-${key}, 0)`,
              }}
            />
          ))}
          <p>
            全期間<strong>{total}</strong>冊
          </p>
        </div>
      </div>
      <ul>
        {shelfStatuses.map(({ key, label, color }) => (
          <li key={key}>
            <Link data-status={key} href={`/bookshelf?status=${key}`}>
              <span className={styles.stamp} style={{ color }}>
                <StatusStamp status={key} />
              </span>
              <span>{label}</span>
              <span className={styles.tally}>
                <b>{counts[key]}</b> 冊
              </span>
              <RiArrowRightSLine aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ReadingEntry({ book, showDate }: { book: Book; showDate: boolean }) {
  const author = getBookAuthorLabel(book.author).trim();
  const ratingValue = book.rating ?? 0;
  const date = showDate ? book.completedAt : null;
  return (
    <li>
      <Link href={getBookHref(book)} className={styles.entry}>
        <div aria-hidden="true">
          <ShelfCover
            title={book.title}
            imageUrl={book.imageUrl}
            source={book.source}
          />
        </div>
        <div>
          <div className={styles.meta}>
            {date && (
              <time dateTime={date}>
                <span className={styles.dateYear}>{date.slice(0, 4)}年</span>
                {Number(date.slice(5, 7))}月{Number(date.slice(8))}日
              </time>
            )}
            {ratingValue > 0 && (
              <span aria-label={`評価 ${book.rating}点`} role="img">
                {[1, 2, 3, 4, 5].map((n) => (
                  <RiStarFill
                    key={n}
                    aria-hidden="true"
                    className={n > ratingValue ? styles.dim : undefined}
                  />
                ))}
              </span>
            )}
          </div>
          <h4>{book.title}</h4>
          {author && author !== "–" && <p>{author}</p>}
          {book.review?.trim() && (
            <div className={styles.note}>
              <RiQuillPenLine aria-hidden="true" />
              <p>
                <span className="sr-only">感想　</span>
                {book.review}
              </p>
            </div>
          )}
        </div>
        <RiArrowRightSLine aria-hidden="true" />
      </Link>
    </li>
  );
}

function PageTurn({
  page,
  lastPage,
  onTurn,
}: {
  page: number;
  lastPage: number;
  onTurn: (page: number) => void;
}) {
  return (
    <div>
      <button
        type="button"
        disabled={page === 0}
        onClick={() => onTurn(page - 1)}
      >
        <RiArrowLeftSLine aria-hidden="true" />
        前へ
      </button>
      <button
        type="button"
        disabled={page === lastPage}
        onClick={() => onTurn(page + 1)}
      >
        次へ
        <RiArrowRightSLine aria-hidden="true" />
      </button>
    </div>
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
  const top = useRef<HTMLElement>(null);
  const lastPage = Math.max(0, Math.ceil(books.length / booksPerPage) - 1);
  const page = Math.min(pageIndex, lastPage);
  const start = page * booksPerPage;
  const end = Math.min(start + booksPerPage, books.length);
  const listName = showDate ? "読み終えた本" : "読了日が未設定の本";

  return (
    <>
      {lastPage > 0 && (
        <nav
          aria-label={`${listName}のページ`}
          className={styles.pager}
          ref={top}
          tabIndex={-1}
        >
          <p role="status">
            {books.length}冊中{" "}
            <b>
              {start + 1}〜{end}
            </b>
            冊
          </p>
          <PageTurn page={page} lastPage={lastPage} onTurn={setPageIndex} />
        </nav>
      )}
      <ul className={styles.entries}>
        {books.slice(start, end).map((book) => (
          <ReadingEntry key={book.id} book={book} showDate={showDate} />
        ))}
      </ul>
      {lastPage > 0 && (
        <nav
          aria-label={`${listName}のページ（一覧下部）`}
          className={styles.pager}
        >
          <p>
            {page + 1} / {lastPage + 1} ページ
          </p>
          <PageTurn
            page={page}
            lastPage={lastPage}
            onTurn={(next) => {
              setPageIndex(next);
              top.current?.focus({ preventScroll: true });
              top.current?.scrollIntoView({ block: "start" });
            }}
          />
        </nav>
      )}
    </>
  );
}

function ReadingRatings({ books }: { books: Book[] }) {
  const { ratings, ratedCount, averageRating } = summarizeReadingRatings(books);
  return (
    <section aria-labelledby="reading-ratings" className={styles.ratings}>
      <div className={styles.average}>
        <h3 id="reading-ratings">読了本の評価</h3>
        {averageRating !== null && (
          <>
            <div className={styles.orbit}>
              <StarOrbit />
              <p>
                平均
                <br />
                <strong>{averageRating.toFixed(1)}</strong>
                <br />/ 5
              </p>
            </div>
            <p>評価あり {ratedCount}冊</p>
          </>
        )}
      </div>
      {averageRating === null ? (
        <p className={styles.message}>
          読了本に星を付けると、平均点と評価の分布がここに並びます。
        </p>
      ) : (
        <dl className={styles.distribution}>
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = ratings[rating - 1];
            return (
              <div key={rating}>
                <dt>{rating}点</dt>
                <dd>
                  <span className={styles.bar} aria-hidden="true">
                    {count > 0 && (
                      <span
                        style={{ width: `${(count / ratedCount) * 100}%` }}
                      />
                    )}
                  </span>
                  <span>{count}冊</span>
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
}

function Frame({
  children,
  hasBooks = false,
}: {
  children: React.ReactNode;
  hasBooks?: boolean;
}) {
  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <Link href="/bookshelf">
          <RiArrowLeftLine aria-hidden="true" />
          本棚へ戻る
        </Link>
        {hasBooks && (
          <a href="#shelf-overview">
            本棚の内訳
            <RiArrowDownLine aria-hidden="true" />
          </a>
        )}
      </div>
      {children}
    </div>
  );
}

const foilMarks = [
  "M10 0Q11 8 18 10 11 12 10 20 9 12 2 10 9 8 10 0",
  "M12 2a8 8 0 1 0 6 12 9 9 0 0 1-6-12",
  "M10 1l2.6 5.7 6.4.9-4.8 4.5 1.2 6.2-5.4-3-5.4 3 1.2-6.2L1 7.6l6.4-.9Z",
];
function BookSpine({ month, fraction }: { month: number; fraction: number }) {
  return (
    <span className={styles.spine} style={{ height: `${fraction * 78}%` }}>
      <span>
        <svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor">
          <path d={foilMarks[month % foilMarks.length]} />
        </svg>
      </span>
    </span>
  );
}

function Title() {
  return <h1 className={styles.title}>読書の振り返り</h1>;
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
  const periodLabel = month === null ? `${year}年` : `${year}年${month + 1}月`;

  return (
    <Frame hasBooks>
      <section className={styles.almanac} aria-labelledby="reading-timeline">
        <div className={styles.scene}>
          <Observatory />
          <Title />
          <div className={styles.year}>
            <label>
              <span className="sr-only">対象年</span>
              <select
                value={year}
                aria-controls="reading-timeline reading-period"
                onChange={(event) => {
                  setRequestedYear(Number(event.target.value));
                  setMonth(null);
                }}
              >
                {shelf.years.map((option) => (
                  <option key={option} value={option}>
                    {option}年
                  </option>
                ))}
              </select>
              <RiArrowDownSLine aria-hidden="true" />
            </label>
            に読み終えた本
          </div>
          <p
            className={`${styles.total} ${report.books.length >= 1000 ? styles.crowded : ""}`}
            aria-live="polite"
          >
            <span className="sr-only">{year}年の読了 </span>
            <strong>{report.books.length}</strong> 冊
          </p>
        </div>
        <h2 id="reading-timeline" className="sr-only">
          月ごとの読了
        </h2>
        {report.books.length === 0 && (
          <p className={styles.firstBook}>
            読了日を記録すると、ここに本が並びます。
          </p>
        )}
        <div
          role="group"
          aria-label="表示する読書記録の月"
          aria-describedby="reading-month-hint"
          className={`${styles.months} ${monthPeak >= 100 ? styles.large : ""}`}
        >
          {report.months.map(({ length: count }, index) => (
            <button
              key={index}
              type="button"
              aria-label={`${index + 1}月、${count}冊`}
              aria-pressed={month === index}
              aria-controls="reading-period"
              onClick={() => setMonth(month === index ? null : index)}
            >
              <span className={styles.track} aria-hidden="true">
                <span>{count}</span>
                {count > 0 && (
                  <BookSpine month={index} fraction={count / monthPeak} />
                )}
              </span>
              <span aria-hidden="true" className={styles.month}>
                {index + 1}
                <small>月</small>
              </span>
            </button>
          ))}
        </div>
        <div className={styles.hint}>
          <p id="reading-month-hint">
            {month === null
              ? "月を選んで読了本と評価を見る"
              : `${month + 1}月の読了本と評価を表示中`}
          </p>
          <button
            type="button"
            aria-pressed={month === null}
            aria-controls="reading-period"
            onClick={() => setMonth(null)}
          >
            年全体
          </button>
        </div>
      </section>

      <section
        id="reading-period"
        aria-labelledby="reading-period-title"
        className={styles.period}
      >
        <header>
          <h2 id="reading-period-title" aria-live="polite">
            {periodLabel}の読書記録
          </h2>
          <p>
            読了 <b>{periodBooks.length}</b> 冊
          </p>
        </header>
        <ReadingRatings books={periodBooks} />
        <section className={styles.log} aria-labelledby="reading-entries-title">
          <h3 id="reading-entries-title">
            <Logbook />
            読了本と感想
          </h3>
          {periodBooks.length ? (
            <ReadingEntries key={periodLabel} books={periodBooks} />
          ) : (
            <p className={styles.message}>
              この期間に読了日を記録した本はありません。
              {shelf.undated.length > 0 && (
                <a href="#undated">
                  読了日が未設定の本を見る
                  <RiArrowDownLine aria-hidden="true" />
                </a>
              )}
            </p>
          )}
        </section>
      </section>
      <ShelfIndex counts={shelf.statusCounts} total={books.length} />

      {shelf.undated.length > 0 && (
        <details id="undated" className={styles.undated}>
          <summary>
            読了日が未設定の本<span>全期間・{shelf.undated.length}冊</span>
            <RiArrowDownSLine aria-hidden="true" />
          </summary>
          <ReadingEntries books={shelf.undated} showDate={false} />
        </details>
      )}
    </Frame>
  );
}

export default function ReadingStatistics() {
  const { data: books, isPending, error, refetch } = useGetBooks();
  if (isPending) {
    return (
      <div className="mt-6">
        <h1 className="sr-only">読書の振り返り</h1>
        <ReadingLoader size="section">読書記録を読み込んでいます</ReadingLoader>
      </div>
    );
  }
  if (!books && error) {
    return (
      <Frame>
        <h1 className="sr-only">読書の振り返り</h1>
        <LoadError onRetry={refetch}>読書記録を読み込めませんでした</LoadError>
      </Frame>
    );
  }
  if (!books?.length) {
    return (
      <Frame>
        <section className={styles.almanac}>
          <div className={styles.scene}>
            <Observatory />
            <Title />
            <svg
              className={styles.openBook}
              viewBox="0 0 100 92"
              aria-hidden="true"
              strokeLinejoin="round"
            >
              <path
                fill="#b25433"
                stroke="#efbd77"
                strokeWidth="2"
                d="M4 42Q25 37 50 54 75 37 96 42V83Q75 78 50 90 25 78 4 83Z"
              />
              <path
                fill="#ffedc3"
                d="M10 37Q29 36 50 50 71 36 90 37V77Q70 76 50 85 30 76 10 77Z"
              />
              <path
                stroke="#ad743b"
                fill="none"
                strokeWidth="2"
                d="M50 50V85M16 48q13 0 26 8m-26 3q13 0 26 7m16-10q13-8 26-8M58 66q13-7 26-7"
              />
              <path
                fill="#ffdb8b"
                d="M50 0q2 15 13 18-11 2-13 17-2-15-13-17Q48 15 50 0M22 18l3 6 6 3-6 2-3 6-3-6-6-2 6-3ZM78 11l3 6 6 3-6 2-3 6-3-6-6-2 6-3Z"
              />
            </svg>
          </div>
          <div className={styles.empty}>
            <h2>まだ本棚に本がありません</h2>
            <p>
              本を登録して読了日や評価を残すと、
              <wbr />
              ここから振り返れます。
            </p>
            <Link href="/books/search" className="primary-action">
              本を探す
              <RiArrowRightSLine aria-hidden="true" />
            </Link>
          </div>
        </section>
      </Frame>
    );
  }
  return <ReadingOverview books={books} />;
}
