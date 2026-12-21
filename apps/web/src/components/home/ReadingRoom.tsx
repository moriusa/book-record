"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  RiArrowLeftSLine,
  RiArrowRightLine,
  RiArrowRightSLine,
  RiBookOpenLine,
  RiEyeLine,
  RiEyeOffLine,
  RiQuillPenLine,
  RiSearchLine,
} from "react-icons/ri";
import { useGetBooks } from "@/app/bookshelf/hooks/useGetBooks";
import { getBookAuthorLabel } from "@/lib/getBookAuthorLabel";
import { getBookHref } from "@/lib/getBookHref";
import type { Book } from "@/types/book";
import { ShelfCover } from "../ui/BookCard";
import BookshopCat from "../ui/BookshopCat";
import { LoadError } from "../ui/Recovery";
import loaderStyles from "../ui/ReadingLoader.module.css";
import { filterOptions, StatusStamp } from "../ui/StatusStamp";
import { MoonSprig } from "./RoomArt";
import HomeNews from "./HomeNews";
import RecentBooks from "./RecentBooks";
import "../ui/shelves.css";
import "./reading-room.css";

function useLocalDay() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const refresh = () => setNow(new Date());
    const next = new Date(now);
    const hour = now.getHours();
    next.setHours(hour < 6 ? 6 : hour < 22 ? 22 : 24, 0, 0, 0);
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

function ReadingDesk({
  reading,
  loading,
  retryBooks,
  nextShelf,
  asleep,
}: {
  reading: Book[];
  loading: boolean;
  retryBooks?: () => Promise<unknown>;
  nextShelf: string | null;
  asleep: boolean;
}) {
  const [hideMemo, setHideMemo] = useState(false);
  const [selectedId, setSelectedId] = useState<string>();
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
        <div className="room-stage" data-empty={!book && !loading}>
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
          {!loading && <BookshopCat pose={asleep ? "curled" : "reading"} />}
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
              {index + 1} / {reading.length}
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
            <StatusStamp status="READING" />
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
          <>
            <div className="room-title" aria-live="polite" aria-atomic="true">
              <MoonSprig />
              <Link href={getBookHref(book)}>
                <h3 className="line-clamp-3">{book.title}</h3>
                <p className="room-author line-clamp-2">
                  {getBookAuthorLabel(book.author)}
                </p>
              </Link>
            </div>
            {book.review?.trim() && (
              <div className="room-note">
                <button
                  type="button"
                  onClick={() => setHideMemo(!hideMemo)}
                  aria-expanded={!hideMemo}
                >
                  {hideMemo ? (
                    <RiEyeOffLine aria-hidden="true" />
                  ) : (
                    <RiEyeLine aria-hidden="true" />
                  )}
                  {hideMemo ? "自分のメモを表示" : "自分のメモを隠す"}
                </button>
                {!hideMemo && <p className="line-clamp-3">{book.review}</p>}
              </div>
            )}
            <div className="room-actions">
              <Link
                className="room-primary"
                href={`/bookshelf/edit/${book.id}`}
              >
                <RiQuillPenLine aria-hidden="true" />
                記録を書く
              </Link>
              <Link className="room-more" href={getBookHref(book)}>
                詳細を見る <RiArrowRightLine aria-hidden="true" />
              </Link>
            </div>
          </>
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

export default function ReadingRoom() {
  const { data: books, isLoading, error, refetch } = useGetBooks();
  const now = useLocalDay();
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
    <main className="reading-room">
      <header className="room-heading">
        <div>
          <p>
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
        asleep={now.getHours() >= 22 || now.getHours() < 6}
      />

      <section
        className="room-library"
        aria-labelledby="bookshelf-overview-heading"
      >
        <div className="room-line">
          <h2 id="bookshelf-overview-heading">
            わたしの本棚 {books && <small>全 {books.length} 冊</small>}
          </h2>
          <Link className="room-more" href="/bookshelf">
            本棚へ <RiArrowRightLine aria-hidden="true" />
          </Link>
        </div>
        <div className="room-index">
          {filterOptions.map(
            ({ value, label }) =>
              value !== "ALL" && (
                <Link
                  key={value}
                  data-status={value}
                  href={`/bookshelf?status=${value}`}
                >
                  <StatusStamp status={value} />
                  <span>{label}</span>
                  <strong>
                    {books
                      ? books.filter((book) => book.status === value).length
                      : "–"}
                    <small>冊</small>
                  </strong>
                </Link>
              ),
          )}
        </div>
        <div className="room-links">
          <Link href="/guides">
            <RiBookOpenLine aria-hidden="true" />
            使い方を見る
          </Link>
          <Link href="/bookshelf/stats">
            読書の振り返り <RiArrowRightLine aria-hidden="true" />
          </Link>
        </div>
      </section>

      {(isLoading || recent.length > 0) && (
        <section
          className="room-arrivals"
          aria-labelledby="recent-books-heading"
        >
          <div className="room-line">
            <h2 id="recent-books-heading">最近追加した本</h2>
            <Link className="room-more" href="/bookshelf">
              すべて見る <RiArrowRightLine aria-hidden="true" />
            </Link>
          </div>
          <div className="room-recent" aria-busy={isLoading}>
            {isLoading && (
              <span role="status">最近追加した本を読み込み中…</span>
            )}
            {recent.map((book) => (
              <Link key={book.id} href={getBookHref(book)}>
                <ShelfCover {...book} />
                <h3 className="line-clamp-2">{book.title}</h3>
                <p className="truncate">{getBookAuthorLabel(book.author)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <RecentBooks readingRoom />
      <HomeNews className="room-news" readingRoom />
    </main>
  );
}
