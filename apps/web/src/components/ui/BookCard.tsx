"use client";

import { memo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getBookHref } from "@/lib/getBookHref";

type Props = {
  id: string;
  isbn: string;
  source: "catalog" | "manual";
  title: string;
  imageUrl: string | null;
};

export const rakutenNoImageUrl =
  /^https?:\/\/thumbnail\.image\.rakuten\.co\.jp\/@0_mall\/book\/cabinet\/noimage(?:_\d+)?\.(?:gif|jpe?g|png)(?:[?#]|$)/i;

export function ShelfCover({
  source,
  title,
  imageUrl,
}: Pick<Props, "source" | "title" | "imageUrl">) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const trimmedUrl = imageUrl?.trim();
  const coverUrl =
    trimmedUrl &&
    trimmedUrl !== failedUrl &&
    !rakutenNoImageUrl.test(trimmedUrl)
      ? trimmedUrl
      : undefined;

  return (
    <div className="shelf-cover">
      {coverUrl ? (
        <Image
          src={coverUrl}
          alt=""
          width={136}
          height={204}
          onError={() => setFailedUrl(coverUrl)}
          className="h-auto max-h-full w-auto max-w-full rounded-xs"
        />
      ) : (
        <div
          className="shelf-binding"
          data-cloth={((title.codePointAt(0) ?? 0) + title.length) % 5}
        >
          <span className="line-clamp-4 wrap-anywhere">{title}</span>
          {source === "manual" && <span className="sr-only">手動登録</span>}
        </div>
      )}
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
