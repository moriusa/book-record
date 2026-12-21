import Link from "next/link";
import { RiQuillPenLine, RiStarFill } from "react-icons/ri";
import type { ReadingListItem } from "@/types/readingList";
import { getBookHref } from "@/lib/getBookHref";
import {
  getBookAuthorLabel,
  getBookPublisherLabel,
} from "@/lib/getBookAuthorLabel";
import { ShelfCover } from "./BookCard";
import { filterOptions, StatusStamp } from "./StatusStamp";
import styles from "./BookListItem.module.css";

export default function BookListItem({
  book,
}: {
  book: Omit<ReadingListItem, "position">;
}) {
  const status = filterOptions.find(({ value }) => value === book.status);
  return (
    <Link href={getBookHref(book)} className={styles.item}>
      <div aria-hidden="true">
        <ShelfCover
          title={book.title}
          imageUrl={book.imageUrl}
          source={book.source}
        />
      </div>
      <div>
        <h3>{book.title}</h3>
        <p>
          {getBookAuthorLabel(book.author)} ・{" "}
          {getBookPublisherLabel(book.publisher)}
          {book.source === "manual" && (
            <span className="inline-block">（手動登録）</span>
          )}
        </p>
        <div className={styles.meta}>
          {status && (
            <span data-status={book.status}>
              <StatusStamp status={book.status} />
              {status.compact ?? status.label}
            </span>
          )}
          {book.rating !== null && book.rating > 0 && (
            <span role="img" aria-label={`評価 ${book.rating}点`}>
              {Array.from({ length: book.rating }, (_, i) => (
                <RiStarFill key={i} aria-hidden="true" />
              ))}
            </span>
          )}
        </div>
      </div>
      {book.review?.trim() && (
        <div className={styles.review}>
          <RiQuillPenLine aria-hidden="true" />
          <p>
            <span className="sr-only">感想　</span>
            {book.review}
          </p>
        </div>
      )}
    </Link>
  );
}
