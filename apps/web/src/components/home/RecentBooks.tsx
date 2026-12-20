"use client";

import { useEffect, useRef, useState } from "react";
import { DawnBook } from "./RoomArt";
import Image from "next/image";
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
const bookCardWidth = "mx-auto w-4/5 max-w-48";
const skeletonBlock = "rounded-sm bg-[#e4e2db]";

export default function RecentBooks({
  readingRoom = false,
}: {
  readingRoom?: boolean;
}) {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const firstExtraBook = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (isExpanded) firstExtraBook.current?.focus();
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
  const heading = personalized ? "あなたの関心に近い新刊" : "最近発売された本";
  const description = personalized
    ? "「読んでいる」「読みたい」や、お気に入り・評価をもとに選んだ本です。"
    : "直近30日の新刊を中心に、最大60日以内の本を紹介します。";
  const extraCount = books.length - mobilePreviewCount;
  return (
    <section
      className={readingRoom ? "room-releases" : "mb-12"}
      aria-labelledby="new-releases-heading"
    >
      {readingRoom ? (
        <header className="room-release-heading">
          <DawnBook />
          <div>
            <h2 id="new-releases-heading">{heading}</h2>
            <p>{description}</p>
          </div>
        </header>
      ) : (
        <>
          <h2
            id="new-releases-heading"
            className="font-serif-jp text-2xl font-medium text-[#293630]"
          >
            {heading}
          </h2>
          <p className="mt-2 text-xs leading-5 text-[#647069]">{description}</p>
        </>
      )}
      {isLoading && (
        <p role="status" className="sr-only">
          新刊を読み込み中
        </p>
      )}
      <ul
        id="new-releases-list"
        aria-busy={isLoading}
        className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4"
      >
        {isLoading &&
          Array.from({ length: mobilePreviewCount }, (_, index) => (
            <li
              key={index}
              aria-hidden="true"
              className={`${bookCardWidth} motion-safe:animate-pulse`}
            >
              <div className={`${skeletonBlock} aspect-2/3`} />
              <div className={`${skeletonBlock} mt-2 h-5 w-4/5`} />
              <div className={`${skeletonBlock} mt-1 h-4 w-3/5`} />
              <div className={`${skeletonBlock} mt-1 h-4 w-2/5`} />
            </li>
          ))}
        {books.map((book, index) => (
          <li
            key={book.isbn}
            className={
              index >= mobilePreviewCount && !isExpanded
                ? "hidden min-w-0 sm:block"
                : "min-w-0"
            }
          >
            <Link
              ref={index === mobilePreviewCount ? firstExtraBook : undefined}
              href={`/books/${book.isbn}`}
              className={`${bookCardWidth} group block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4`}
            >
              <div className="relative aspect-2/3">
                <Image
                  src={book.imageUrl}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 192px, (min-width: 640px) 20vw, 36vw"
                  className="object-contain"
                />
              </div>
              <p className="mt-2 line-clamp-2 wrap-anywhere text-sm font-medium group-hover:underline">
                {book.title}
              </p>
              {book.author && (
                <p className="mt-1 truncate text-xs text-[#647069]">
                  {book.author}
                </p>
              )}
              <time
                dateTime={book.releaseDate}
                className="mt-1 block text-xs text-[#647069]"
              >
                {readingRoom
                  ? book.releaseDate.replaceAll("-", ".")
                  : book.releaseDate.replaceAll("-", "/")}
                {book.approximate ? "頃" : ""}
                {readingRoom && " 発売"}
              </time>
            </Link>
          </li>
        ))}
      </ul>
      {extraCount > 0 && (
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls="new-releases-list"
          onClick={() => setIsExpanded((expanded) => !expanded)}
          className="mt-5 min-h-11 w-full rounded-lg border border-[#344941]/20 px-4 py-2 text-sm font-medium text-[#344941] hover:bg-[#e8ece1] focus-visible:outline-2 focus-visible:outline-offset-2 sm:hidden"
        >
          {isExpanded ? "閉じる" : `さらに${extraCount}冊を見る`}
        </button>
      )}
    </section>
  );
}
