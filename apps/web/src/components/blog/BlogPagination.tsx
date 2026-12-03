import Link from "next/link";
import { RiArrowLeftSLine, RiArrowRightSLine } from "react-icons/ri";
import { getBlogPageHref } from "@/lib/blogPagination";

const buttonClass =
  "inline-flex min-h-10 min-w-9 items-center justify-center rounded-md border px-2 sm:min-h-11 sm:min-w-11";
const linkClass = `${buttonClass} border-[#344941]/15 text-[#43584e] transition-colors hover:border-[#344941]/40 hover:bg-[#e8ece1]`;

export default function BlogPagination({
  path,
  page,
  totalPages,
  headingId,
  keyword,
}: {
  path: string;
  page: number;
  totalPages: number;
  headingId: string;
  keyword?: string;
}) {
  if (totalPages <= 1) return null;

  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((number) => number >= 1 && number <= totalPages)
    .sort((a, b) => a - b);
  const href = (number: number) =>
    `${getBlogPageHref(path, number, keyword)}#${headingId}`;

  return (
    <nav
      aria-label="記事一覧のページ切り替え"
      className="mt-7 flex flex-wrap items-center justify-center gap-1.5 text-sm tabular-nums sm:mt-9 sm:gap-2"
    >
      {page > 1 && (
        <Link
          href={href(page - 1)}
          aria-label="前のページ"
          className={linkClass}
        >
          <RiArrowLeftSLine aria-hidden="true" className="text-lg" />
        </Link>
      )}
      {pages.map((number, index) => (
        <span
          key={number}
          className="inline-flex items-center gap-1.5 sm:gap-2"
        >
          {index > 0 && number - pages[index - 1] > 1 && (
            <span aria-hidden="true" className="text-[#526158]">
              …
            </span>
          )}
          {number === page ? (
            <span
              aria-current="page"
              aria-label={`${number}ページ目`}
              className={`${buttonClass} border-[#344941] bg-[#344941] font-semibold text-white`}
            >
              {number}
            </span>
          ) : (
            <Link
              href={href(number)}
              aria-label={`${number}ページ目`}
              className={linkClass}
            >
              {number}
            </Link>
          )}
        </span>
      ))}
      {page < totalPages && (
        <Link
          href={href(page + 1)}
          aria-label="次のページ"
          className={linkClass}
        >
          <RiArrowRightSLine aria-hidden="true" className="text-lg" />
        </Link>
      )}
    </nav>
  );
}
