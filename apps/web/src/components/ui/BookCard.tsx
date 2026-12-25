"use client";

import { memo } from "react";
import Link from "next/link";
import { getBookHref } from "@/lib/getBookHref";
import BookCoverImage from "./BookCoverImage";

type Props = {
  id: string;
  isbn: string;
  source: "catalog" | "manual";
  title: string;
  imageUrl: string | null;
};

export function ShelfCover({
  source,
  title,
  imageUrl,
}: Pick<Props, "source" | "title" | "imageUrl">) {
  return (
    <div className="shelf-cover">
      <BookCoverImage
        imageUrl={imageUrl}
        variant="shelf"
        alt=""
        width={136}
        height={204}
        className="h-auto max-h-full w-auto max-w-full rounded-xs"
      >
        <div
          className="shelf-binding"
          data-cloth={((title.codePointAt(0) ?? 0) + title.length) % 5}
        >
          <span className="line-clamp-4 wrap-anywhere">{title}</span>
          {source === "manual" && <span className="sr-only">手動登録</span>}
        </div>
      </BookCoverImage>
    </div>
  );
}

const BookCard = ({ id, isbn, source, title, imageUrl }: Props) => {
  return (
    <Link
      href={getBookHref({ id, isbn, source })}
      aria-label={`${title}の詳細を見る`}
      title={title}
      className="shelf-book group"
    >
      <ShelfCover source={source} title={title} imageUrl={imageUrl} />
    </Link>
  );
};

export default memo(BookCard);
