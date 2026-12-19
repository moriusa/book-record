import Link from "next/link";
import {
  RiArrowRightSLine,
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

export default function ShelfEntry({ book }: { book: Book }) {
  const status = filterOptions.find(({ value }) => value === book.status);
  const rating = book.rating ?? 0;
  return (
    <Link className="shelf-entry" href={getBookHref(book)}>
      <div aria-hidden="true">
        <ShelfCover
          title={book.title}
          source={book.source}
          imageUrl={book.imageUrl}
        />
      </div>
      <div className="entry-details">
        <h3>{book.title}</h3>
        <p className="entry-byline">
          {getBookAuthorLabel(book.author)}
          <span aria-hidden="true"> · </span>
          {getBookPublisherLabel(book.publisher)}
          {book.source === "manual" && <span>（手動登録）</span>}
        </p>
        <div className="entry-record">
          {status && (
            <span className="entry-status">
              <StatusStamp status={book.status} />
              {status.compact ?? status.label}
            </span>
          )}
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
      <RiArrowRightSLine className="entry-arrow" aria-hidden="true" />
    </Link>
  );
}
