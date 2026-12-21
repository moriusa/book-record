import { memo } from "react";
import Link from "next/link";
import {
  RiArrowRightSLine,
  RiHeartFill,
  RiQuillPenLine,
  RiStarFill,
  RiStarLine,
} from "react-icons/ri";
import type { Book } from "@/types/book";
import { getBookHref } from "@/lib/getBookHref";
import {
  getBookAuthorLabel,
  getBookPublisherLabel,
} from "@/lib/getBookAuthorLabel";
import { ShelfCover } from "./BookCard";
import { filterOptions, StatusStamp } from "./StatusStamp";

function ShelfEntry({ book }: { book: Book }) {
  const status = filterOptions.find(({ value }) => value === book.status);
  const rating = book.rating ?? 0;
  const finished = book.status === "COMPLETED" && book.completedAt;

  return (
    <Link className="shelf-entry" href={getBookHref(book)}>
      <div className="entry-ledge" aria-hidden="true">
        <ShelfCover
          title={book.title}
          source={book.source}
          imageUrl={book.imageUrl}
        />
      </div>
      <div className="entry-copy">
        <div className="entry-body">
          <div className="entry-info">
            <div className="entry-heading">
              <h3>{book.title}</h3>
              {book.isFavorite && (
                <span className="entry-favorite" title="お気に入り">
                  <RiHeartFill aria-hidden="true" />
                  <span className="sr-only">お気に入り</span>
                </span>
              )}
              <p className="entry-byline">
                <span>{getBookAuthorLabel(book.author)}</span>
                <span>{getBookPublisherLabel(book.publisher)}</span>
                {book.source === "manual" && <span>手動登録</span>}
              </p>
            </div>
            {rating > 0 && (
              <span
                className="entry-stars"
                role="img"
                aria-label={`5点満点中${rating}点`}
              >
                {[1, 2, 3, 4, 5].map((point) =>
                  point <= rating ? (
                    <RiStarFill key={point} aria-hidden="true" />
                  ) : (
                    <RiStarLine key={point} aria-hidden="true" />
                  ),
                )}
              </span>
            )}
          </div>
          {book.review?.trim() && (
            <div className="entry-note">
              <RiQuillPenLine aria-hidden="true" />
              <p>
                <span className="sr-only">感想　</span>
                {book.review}
              </p>
            </div>
          )}
        </div>
        {status && (
          <span className="entry-status" data-status={book.status}>
            <StatusStamp status={book.status} />
            <span className="entry-status-label">
              {status.compact ?? status.label}
            </span>
            {finished && (
              <time dateTime={finished}>
                <span className="sr-only">読了日 </span>
                {finished.replaceAll("-", ".")}
              </time>
            )}
          </span>
        )}
      </div>
      <RiArrowRightSLine className="entry-arrow" aria-hidden="true" />
    </Link>
  );
}

export default memo(ShelfEntry);
