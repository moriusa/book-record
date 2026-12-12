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

const rakutenNoImageUrl =
  /^https?:\/\/thumbnail\.image\.rakuten\.co\.jp\/@0_mall\/book\/cabinet\/noimage(?:_\d+)?\.(?:gif|jpe?g|png)(?:[?#]|$)/i;

const BookCard = ({ id, isbn, source, title, imageUrl }: Props) => {
  const trimmedUrl = imageUrl?.trim();
  const coverUrl =
    trimmedUrl && !rakutenNoImageUrl.test(trimmedUrl) ? trimmedUrl : undefined;

  return (
    <Link
      href={getBookHref({ id, isbn, source })}
      aria-label={`${title}の詳細を見る`}
      title={coverUrl ? undefined : title}
      className="group relative mx-auto block aspect-2/3 w-[82%] min-w-0 rounded-r-[3px] rounded-l-[1px] border-l-[3px] border-black/10 bg-[#d9d4c5] shadow-[4px_5px_12px_rgb(38_48_43/15%)] transition duration-300 hover:z-10 hover:-translate-y-1 hover:shadow-[6px_9px_18px_rgb(38_48_43/18%)] focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60736a] focus-visible:ring-offset-3 focus-visible:ring-offset-[#f5f3ed]"
    >
      <div className="relative h-full overflow-hidden rounded-r-[3px] rounded-l-[1px] bg-[#d9d4c5]">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 28vw, (max-width: 768px) 22vw, (max-width: 1024px) 17vw, 14vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div
            className={`flex h-full items-center justify-center px-2.5 pb-2.5 sm:px-3 ${source === "manual" ? "pt-8" : "pt-2.5"}`}
          >
            <span className="line-clamp-4 wrap-anywhere text-center font-serif-jp text-xs leading-snug font-semibold text-[#293630] sm:text-sm">
              {title}
            </span>
          </div>
        )}
        {source === "manual" && (
          <span className="absolute right-1.5 top-1.5 rounded-sm bg-[#f7f5ef]/92 px-1.5 py-1 text-[9px] font-medium tracking-[0.08em] text-[#526159] shadow-sm">
            手動登録
          </span>
        )}
      </div>
    </Link>
  );
};

export default BookCard;
