"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { BookParcel, MoonlitShop } from "./RoomArt";
import { ShelfCover } from "../ui/BookCard";
import { RiArrowDownSLine } from "react-icons/ri";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/providers/AuthProvider";
import { authFetcher } from "@/lib/fetcher";

type RecentBook = {
  isbn: string;
  title: string;
  author: string;
  imageUrl: string;
  releaseDate: string;
  approximate: boolean;
};

type Recommendation = { books: RecentBook[]; personalized: boolean };

const mobilePreviewCount = 4;

function AuthorQuill() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4 19C3 14 6 9 11 6l-1 4 4-6 9-3-3 9-6 3 4-1q-3 6-12 7Z" />
      <path fill="none" stroke="#f7d993" strokeWidth="1.5" d="M5 19 19 5" />
      <path
        fill="none"
        stroke="#a3522c"
        strokeWidth="1.8"
        strokeLinecap="round"
        d="m2 22 8-8m0 8h9"
      />
    </svg>
  );
}

function ReleaseDate({ book }: { book: RecentBook }) {
  const [year, month, day] = book.releaseDate.split("-");
  return (
    <div className="room-release-date">
      <time dateTime={book.releaseDate}>
        <span>{year}.</span>
        {month}.{day}
        <span>{book.approximate && "頃"} 発売</span>
      </time>
      <svg viewBox="0 0 26 26" fill="none" aria-hidden="true">
        <circle cx="13" cy="13" r="12" stroke="currentColor" />
        <path
          d="M6 13h13l-5-5m5 5-5 5"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

export default function RecentBooks({
  storefront,
  footer,
}: {
  storefront?: ReactNode;
  footer?: ReactNode;
}) {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const firstExtraBook = useRef<HTMLAnchorElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isExpanded) {
      firstExtraBook.current?.focus({ preventScroll: true });
      firstExtraBook.current?.scrollIntoView({ block: "nearest" });
    } else if (toggle.current && toggle.current === document.activeElement) {
      toggle.current.scrollIntoView({ block: "end" });
    }
  }, [isExpanded]);

  const {
    data: recommendation,
    isError: isRecommendationError,
    isLoading: isRecommendationLoading,
  } = useQuery({
    queryKey: ["recent-books-recommended", user?.userId],
    queryFn: () =>
      authFetcher<Recommendation>("/recent-books/recommended", {
        cache: "no-store",
      }),
    enabled: Boolean(user),
    retry: false,
  });
  const showGeneral = !user || (isRecommendationError && !recommendation);
  const { data: general, isLoading: isGeneralLoading } = useQuery({
    queryKey: ["recent-books"],
    queryFn: async (): Promise<RecentBook[]> => {
      const response = await fetch("/api/recent-books");
      if (!response.ok) throw new Error("Recent books unavailable");
      const data: { all: RecentBook[] } | RecentBook[] = await response.json();
      return Array.isArray(data) ? data : data.all;
    },
    enabled: showGeneral,
    staleTime: 15 * 60 * 1000,
    retry: false,
  });

  const books = (showGeneral ? general : recommendation?.books) ?? [];
  const isLoading = showGeneral ? isGeneralLoading : isRecommendationLoading;
  if (!isLoading && !books.length) return null;

  const personalized = Boolean(user && recommendation?.personalized);
  const extraCount = books.length - mobilePreviewCount;

  return (
    <section
      className="room-releases"
      data-shop={storefront ? "" : undefined}
      aria-labelledby="new-releases-heading"
    >
      <header className="room-release-heading">
        {storefront ?? <MoonlitShop />}
        <div>
          <svg viewBox="0 0 154 26" fill="currentColor" aria-hidden="true">
            <path d="M5 13h48m48 0h48" stroke="currentColor" />
            <path d="M1 13l3-2 3 2-3 2Zm146 0 3-2 3 2-3 2ZM58 13l3-5 3 5-3 5Zm32 0 3-5 3 5-3 5ZM77 0q1 11 9 13-8 2-9 13-1-11-9-13Q76 11 77 0" />
          </svg>
          <h2 id="new-releases-heading">新刊だより</h2>
          <p>
            {isLoading ? (
              "新刊を選んでいます…"
            ) : personalized ? (
              <>
                本棚の作家や<span className="inline-block">ジャンルから、</span>
                <br />
                おすすめの新刊をお届け
              </>
            ) : (
              <>
                直近30日を中心に、
                <br />
                60日以内の新刊をお届け
              </>
            )}
          </p>
        </div>
        {!storefront && <BookParcel />}
      </header>
      {isLoading && (
        <p role="status" className="sr-only">
          新刊を読み込み中
        </p>
      )}
      <ul id="new-releases-list" aria-busy={isLoading}>
        {isLoading &&
          Array.from({ length: mobilePreviewCount }, (_, i) => (
            <li key={i} aria-hidden="true" className="room-release-placeholder">
              <div className="room-display">
                <div className="shelf-cover" />
              </div>
            </li>
          ))}
        {books.map((book, index) => (
          <li
            key={book.isbn}
            data-collapsed={index >= mobilePreviewCount && !isExpanded}
          >
            <Link
              ref={index === mobilePreviewCount ? firstExtraBook : undefined}
              href={`/books/${book.isbn}`}
              title={[book.title, book.author].filter(Boolean).join(" ／ ")}
            >
              <div className="room-display" aria-hidden="true">
                {storefront && <span className="release-niche" />}
                <ShelfCover
                  source="catalog"
                  title={book.title}
                  imageUrl={book.imageUrl}
                />
              </div>
              <div className="room-imprint">
                {book.author && (
                  <p>
                    <AuthorQuill />
                    <span className="line-clamp-2 wrap-anywhere">
                      {book.author}
                    </span>
                  </p>
                )}
                <h3 className="line-clamp-2 wrap-anywhere">{book.title}</h3>
                <ReleaseDate book={book} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {extraCount > 0 && (
        <button
          ref={toggle}
          type="button"
          aria-expanded={isExpanded}
          aria-controls="new-releases-list"
          onClick={(event) => {
            if (isExpanded) event.currentTarget.focus({ preventScroll: true });
            setIsExpanded(!isExpanded);
          }}
        >
          <svg
            className="room-folio"
            viewBox="0 0 36 28"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M18 12Q10 6 4 7v15q8-1 14 3 6-4 14-3V7q-6-1-14 5Z" />
            <path d="M18 12v13" stroke="var(--night)" />
            <path
              d="M1 11v14q9-1 15 2m4 0q6-3 15-2V11"
              fill="none"
              stroke="currentColor"
            />
            <path d="M18 0q1 4 4 5-3 1-4 5-1-4-4-5 3-1 4-5" />
          </svg>
          {isExpanded ? "新刊を折りたたむ" : `あと${extraCount}冊を見る`}
          <RiArrowDownSLine aria-hidden="true" />
        </button>
      )}
      {!isLoading && footer}
    </section>
  );
}
