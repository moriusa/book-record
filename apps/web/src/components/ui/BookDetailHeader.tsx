"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { RiArrowDownLine, RiBookOpenLine } from "react-icons/ri";
import { BOOK_READING_RECORD_ID } from "./BookDetailSection";
import BookshopCat from "./BookshopCat";
import "./book-detail.css";

type Props = {
  title: ReactNode;
  imageUrl?: string | null;
  isCoverLoading?: boolean;
  children?: ReactNode;
  recordLinkLabel?: string;
  action?: ReactNode;
};

export default function BookDetailHeader({
  title,
  imageUrl,
  isCoverLoading = false,
  children,
  recordLinkLabel,
  action,
}: Props) {
  const [failedCover, setFailedCover] = useState<string>();
  const cover = imageUrl?.trim();
  // Request a larger thumbnail only for size-limited Rakuten covers.
  const largeCover = cover?.startsWith("https://thumbnail.image.rakuten.co.jp/")
    ? cover.replace(/([?&]_ex=)(\d+)x(\d+)(?=&|$)/, (match, prefix, w, h) =>
        w === h && Number(w) < 480 ? prefix + "480x480" : match,
      )
    : cover;
  const source = failedCover === largeCover ? cover : largeCover;
  const showCover =
    source &&
    cover &&
    cover !== failedCover &&
    !/\/noimage(?:_\d+)?\.(?:gif|jpe?g|png)(?:[?#]|$)/i.test(cover);

  return (
    <header
      className="book-spread"
      data-long-title={
        (typeof title === "string" && title.length > 20) || undefined
      }
    >
      <div className="book-window">
        <BookshopCat pose="gaze" />
        <span className="window-star" aria-hidden="true" />
        <div className="window-cover">
          {showCover ? (
            <Image
              key={source}
              src={source}
              alt=""
              width={256}
              height={384}
              priority
              onError={() => setFailedCover(source)}
              className="h-full w-auto max-w-full rounded-xs object-contain"
            />
          ) : (
            <div className="window-binding" aria-hidden="true">
              {!isCoverLoading && (
                <>
                  <RiBookOpenLine />
                  <span className="line-clamp-4 wrap-anywhere">{title}</span>
                  <span>✦</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="title-leaf">
        <span className="leaf-ribbon" aria-hidden="true">
          ✦
        </span>
        <svg
          className="leaf-ornament"
          viewBox="0 0 132 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M66 0Q67 11 75 12Q67 13 66 24Q65 13 57 12Q65 11 66 0M48 7l3 5-3 5-3-5zM84 7l3 5-3 5-3-5z" />
          <path d="M2 12h38m52 0h38" stroke="currentColor" />
          <circle cx="2" cy="12" r="1.5" />
          <circle cx="130" cy="12" r="1.5" />
        </svg>
        <h1>{title}</h1>
        {children}
        {recordLinkLabel ? (
          <a href={`#${BOOK_READING_RECORD_ID}`} className="book-primary">
            {recordLinkLabel}
            <RiArrowDownLine aria-hidden="true" />
          </a>
        ) : (
          action
        )}
      </div>
    </header>
  );
}
