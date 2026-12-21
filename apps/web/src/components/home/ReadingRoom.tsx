"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  RiArrowLeftSLine,
  RiArrowRightLine,
  RiArrowRightSLine,
  RiSearchLine,
} from "react-icons/ri";
import type { useGetBooks } from "@/app/bookshelf/hooks/useGetBooks";
import { getBookAuthorLabel } from "@/lib/getBookAuthorLabel";
import { getBookHref } from "@/lib/getBookHref";
import type { Book } from "@/types/book";
import { ShelfCover } from "../ui/BookCard";
import { useAuth } from "../providers/AuthProvider";
import { DayMark, WindowCat, WindowView } from "./ReadingWindow";
import { daylight, type Daylight } from "./daylight";
import { LoadError } from "../ui/Recovery";
import loaderStyles from "../ui/ReadingLoader.module.css";
import { bookStatusOptions } from "../ui/StatusStamp";
import { StatusSeal } from "../ui/StatusSeal";
import { ShelfCrest, ShelfMark, ShelfCorners } from "./LibraryArt";
import DeskJournal from "./DeskJournal";
import HomeNews, { type Update } from "./HomeNews";
import PostOffice from "./PostOffice";
import RecentBooks from "./RecentBooks";
import "../ui/shelves.css";
import "./reading-room.css";

function useLocalDay() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const refresh = () => setNow(new Date());
    const next = new Date(now);
    const hour = now.getHours();
    next.setHours(
      [6, 11, 17, 22].find((boundary) => boundary > hour) ?? 24,
      0,
      0,
      0,
    );
    const timer = window.setTimeout(
      refresh,
      Math.max(0, next.getTime() - Date.now()),
    );
    window.addEventListener("focus", refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [now]);

  return now;
}

// The desk is mounted per reader. Keep only their selection and privacy setting in this tab.
function useDeskSetting(key: string) {
  const { user } = useAuth();
  const name = user && `tsumihon:desk:${user.userId}:${key}`;
  const [value, setValue] = useState(() => {
    try {
      return name && sessionStorage.getItem(name);
    } catch {
      return null;
    }
  });
  return [
    value,
    (next: string) => {
      setValue(next);
      try {
        if (name) sessionStorage.setItem(name, next);
      } catch {
        // Switching books still works with storage disabled.
      }
    },
  ] as const;
}

function ReadingDesk({
  reading,
  loading,
  retryBooks,
  nextShelf,
  time,
}: {
  reading: Book[];
  loading: boolean;
  retryBooks?: () => Promise<unknown>;
  nextShelf: string | null;
  time: Daylight;
}) {
  const [memoSetting, setMemoSetting] = useDeskSetting("memo");
  const hideMemo = memoSetting === "hidden";
  const [selectedId, setSelectedId] = useDeskSetting("book");
  const touch = useRef<{ x: number; y: number } | null>(null);
  const index = Math.max(
    0,
    reading.findIndex((entry) => entry.id === selectedId),
  );
  const book = reading[index];
  const turn = (step: number) => {
    setSelectedId(reading[(index + step + reading.length) % reading.length].id);
  };

  return (
    <section className="room-desk" aria-labelledby="current-reading-heading">
      <div className="room-window">
        <div
          className="room-stage"
          data-empty={!book && !loading}
          data-multiple={reading.length > 1}
          onTouchStart={(event) => {
            const point = event.touches[0];
            touch.current =
              reading.length > 1 && event.touches.length === 1
                ? { x: point.clientX, y: point.clientY }
                : null;
          }}
          onTouchCancel={() => {
            touch.current = null;
          }}
          onTouchEnd={(event) => {
            const start = touch.current;
            touch.current = null;
            if (!start || reading.length < 2) return;
            const point = event.changedTouches[0];
            const dx = point.clientX - start.x;
            if (
              Math.abs(dx) > 48 &&
              Math.abs(dx) > Math.abs(point.clientY - start.y) * 1.5
            ) {
              if (event.cancelable) event.preventDefault();
              turn(dx < 0 ? 1 : -1);
            }
          }}
        >
          <WindowView time={time} />
          {book ? (
            <Link
              key={book.id}
              href={getBookHref(book)}
              aria-label={book.title + "の詳細を見る"}
            >
              <ShelfCover {...book} />
            </Link>
          ) : loading ? (
            <span
              className={`room-placeholder ${loaderStyles.cover}`}
              aria-hidden="true"
            />
          ) : null}
          {!loading && <WindowCat time={time} />}
        </div>
        {reading.length > 1 && (
          <div
            className="room-paging"
            role="group"
            aria-label="読書中の本を切り替える"
          >
            <button type="button" aria-label="前の本" onClick={() => turn(-1)}>
              <RiArrowLeftSLine aria-hidden="true" />
            </button>
            <span>
              <b>{index + 1}</b> / {reading.length}
            </span>
            <button type="button" aria-label="次の本" onClick={() => turn(1)}>
              <RiArrowRightSLine aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <div className="room-leaf">
        <div className="room-kicker">
          <h2 id="current-reading-heading">
            <svg
              className="journal-mark"
              viewBox="0 0 32 32"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
            >
              <path d="M16 12Q11 8 3 9v15q8-1 13 3 5-4 13-3V9q-8-1-13 3v15" />
              <path d="M7 14q4 0 6 2m-6 3q4 0 6 2m6-5q2-2 6-2m-6 7q2-2 6-2" />
              <path
                fill="currentColor"
                stroke="none"
                d="M16 0q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5Z"
              />
            </svg>
            今、読んでいる本
          </h2>
          {reading.length > 1 && (
            <Link href="/bookshelf?status=READING" className="room-more">
              {reading.length}冊すべて見る{" "}
              <RiArrowRightLine aria-hidden="true" />
            </Link>
          )}
        </div>
        {loading ? (
          <p role="status">読書記録を読み込み中…</p>
        ) : retryBooks ? (
          <LoadError onRetry={retryBooks}>本棚を読み込めませんでした</LoadError>
        ) : book ? (
          <DeskJournal
            book={book}
            time={time}
            hideMemo={hideMemo}
            onToggleMemo={() => setMemoSetting(hideMemo ? "visible" : "hidden")}
          />
        ) : (
          <>
            <h3>
              {nextShelf
                ? "次は、どの一冊にしますか？"
                : "次に読む本を探しませんか？"}
            </h3>
            <p>読書中の本はここに並びます。</p>
            <Link className="room-primary" href={nextShelf ?? "/books/search"}>
              {nextShelf ? "本棚から次の一冊を選ぶ" : "次に読む本を探す"}
              <RiArrowRightLine aria-hidden="true" />
            </Link>
          </>
        )}
      </div>
    </section>
  );
}

function Arrivals({ recent, loading }: { recent: Book[]; loading: boolean }) {
  const shelf = useRef<HTMLDivElement>(null);
  const stride = useRef(0);
  const [range, setRange] = useState({ first: 1, last: recent.length });

  useEffect(() => {
    const rail = shelf.current;
    if (!rail) return;
    let steps = 0;
    const updateRange = () => {
      const offset = stride.current
        ? Math.round(rail.scrollLeft / stride.current)
        : 0;
      const first = 1 + Math.max(0, Math.min(steps, offset));
      const last = first + recent.length - steps - 1;
      setRange((old) =>
        old.first === first && old.last === last ? old : { first, last },
      );
    };
    const observer = new ResizeObserver(() => {
      const [a, b] = rail.children;
      stride.current = b
        ? b.getBoundingClientRect().left - a.getBoundingClientRect().left
        : 0;
      steps = stride.current
        ? Math.round((rail.scrollWidth - rail.clientWidth) / stride.current)
        : 0;
      updateRange();
    });
    observer.observe(rail);
    rail.addEventListener("scroll", updateRange);
    return () => {
      observer.disconnect();
      rail.removeEventListener("scroll", updateRange);
    };
  }, [recent.length, loading]);

  function step(direction: number) {
    shelf.current?.scrollBy({ left: direction * stride.current });
  }
  return (
    <section className="room-arrivals" aria-labelledby="recent-books-heading">
      <div className="room-line">
        <h2 id="recent-books-heading">
          <ShelfCrest arrivals />
          最近追加した本
        </h2>
        <Link className="room-more" href="/bookshelf">
          すべて見る <RiArrowRightLine aria-hidden="true" />
        </Link>
      </div>
      <div className="room-cabinet">
        <ShelfCorners />
        <div
          ref={shelf}
          id="room-arrival-books"
          className="room-recent"
          aria-busy={loading}
        >
          {loading && <span role="status">最近追加した本を読み込み中…</span>}
          {recent.map((book) => (
            <Link key={book.id} href={getBookHref(book)} title={book.title}>
              <ShelfCover {...book} />
              <h3 className="line-clamp-2">{book.title}</h3>
              <p className="truncate">{getBookAuthorLabel(book.author)}</p>
            </Link>
          ))}
        </div>
        {!loading && (range.first > 1 || range.last < recent.length) && (
          <div className="room-rail-controls">
            <button
              type="button"
              aria-label="前の書影へ"
              aria-controls="room-arrival-books"
              disabled={range.first <= 1}
              onClick={() => step(-1)}
            >
              <RiArrowLeftSLine aria-hidden="true" />
            </button>
            <span aria-live="polite" aria-atomic="true">
              {range.first}–{range.last} ／ {recent.length}冊
            </span>
            <button
              type="button"
              aria-label="次の書影へ"
              aria-controls="room-arrival-books"
              disabled={range.last >= recent.length}
              onClick={() => step(1)}
            >
              <RiArrowRightSLine aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default function ReadingRoom({
  shelf,
  updates,
}: {
  shelf: ReturnType<typeof useGetBooks>;
  updates: Update[];
}) {
  const { data: books, isLoading, error, refetch } = shelf;
  const now = useLocalDay();
  const time = daylight(now.getHours());
  const recent = [...(books ?? [])]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 5);
  const reading = (books ?? [])
    .filter((book) => book.status === "READING")
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  const nextShelf = books?.some((book) => book.status === "WANT_TO_READ")
    ? "/bookshelf?status=WANT_TO_READ"
    : books?.some((book) => book.status === "ON_HOLD")
      ? "/bookshelf?status=ON_HOLD"
      : null;

  return (
    <div className="reading-room" data-time={time}>
      <header className="room-heading">
        <div>
          <p>
            <DayMark time={time} />
            {now.toLocaleDateString("ja-JP", {
              month: "long",
              day: "numeric",
              weekday: "short",
            })}
          </p>
          <h1>おかえりなさい。</h1>
        </div>
        <Link className="room-primary" href="/books/search">
          <RiSearchLine aria-hidden="true" />
          本を探す
        </Link>
      </header>

      <ReadingDesk
        reading={reading}
        loading={isLoading}
        retryBooks={error && !books ? refetch : undefined}
        nextShelf={nextShelf}
        time={time}
      />

      <section
        className="room-library"
        aria-labelledby="bookshelf-overview-heading"
      >
        <div className="room-line">
          <h2 id="bookshelf-overview-heading">
            <ShelfCrest />
            わたしの本棚
            {books && (
              <small>
                全 <b>{books.length}</b> 冊
              </small>
            )}
          </h2>
          <Link className="room-more" href="/bookshelf">
            本棚へ <RiArrowRightLine aria-hidden="true" />
          </Link>
        </div>
        <div className="room-index">
          {bookStatusOptions.map(({ value, label, compact }) => (
            <Link
              key={value}
              data-status={value}
              href={`/bookshelf?status=${value}`}
            >
              <StatusSeal status={value} className="room-plate" />
              <span className="room-status-name">{compact ?? label}</span>
              <strong>
                {books
                  ? books.filter((book) => book.status === value).length
                  : "–"}
                <small>冊</small>
              </strong>
              <RiArrowRightSLine aria-hidden="true" />
            </Link>
          ))}
        </div>
        <div className="room-links">
          <Link href="/bookshelf/lists">
            <ShelfMark name="lists" />
            リスト
          </Link>
          <Link href="/bookshelf/collections">
            <ShelfMark name="picks" />
            本10選
          </Link>
          <Link href="/bookshelf/stats">
            <ShelfMark name="stats" />
            <span>
              <span className="hidden sm:inline">読書の</span>振り返り
            </span>
          </Link>
          <Link href="/guides">
            <ShelfMark name="guide" />
            <span>
              使い方<span className="hidden sm:inline">を見る</span>
            </span>
          </Link>
        </div>
      </section>

      {(isLoading || recent.length > 0) && (
        <Arrivals recent={recent} loading={isLoading} />
      )}

      <RecentBooks />
      <HomeNews updates={updates} masthead={<PostOffice time={time} />} />
    </div>
  );
}
