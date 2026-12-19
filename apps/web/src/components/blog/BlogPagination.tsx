import Link from "next/link";
import { RiArrowLeftSLine, RiArrowRightSLine } from "react-icons/ri";
import { getBlogPageHref } from "@/lib/blogPagination";

const pageNumberClass =
  "inline-flex min-h-11 min-w-10 items-center justify-center rounded-xs border px-1.5 sm:min-w-11 sm:px-2";
const directionLinkClass =
  "flex min-h-11 items-center gap-0.5 text-xs font-medium text-[#20372f] underline-offset-4 hover:underline sm:gap-1 sm:text-sm";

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
      className="relative mt-7 border-t border-[#849487]/55 pt-2 text-sm tabular-nums before:absolute before:-top-px before:left-0 before:h-0.5 before:w-9 before:bg-[#b56d48] sm:mt-9 sm:pt-3"
    >
      <div className="mx-auto grid max-w-md grid-cols-[1fr_minmax(0,auto)_1fr] items-center">
        {page > 1 && (
          <Link
            href={href(page - 1)}
            rel="prev"
            className={`${directionLinkClass} col-start-1 row-start-1 justify-self-start`}
          >
            <RiArrowLeftSLine
              aria-hidden="true"
              className="shrink-0 text-base"
            />
            前のページ
          </Link>
        )}
        <p className="col-start-2 row-start-1 min-w-0 px-1 text-center leading-tight text-[#526158] sm:px-4">
          <span className="sr-only">
            全{totalPages}ページ中、{page}ページ目
          </span>
          <span aria-hidden="true" className="wrap-anywhere">
            <strong className="font-serif-jp text-xl font-semibold text-[#20372f] sm:text-2xl">
              {page}
            </strong>
            <span className="mx-1.5 text-[#526158]">/</span>
            {totalPages}
          </span>
        </p>
        {page < totalPages && (
          <Link
            href={href(page + 1)}
            rel="next"
            className={`${directionLinkClass} col-start-3 row-start-1 justify-self-end`}
          >
            次のページ
            <RiArrowRightSLine
              aria-hidden="true"
              className="shrink-0 text-base"
            />
          </Link>
        )}
      </div>
      <ol className="mt-2 flex flex-wrap items-center justify-center gap-1 sm:gap-2">
        {pages.map((number, index) => (
          <li key={number} className="inline-flex items-center gap-1 sm:gap-2">
            {index > 0 && number - pages[index - 1] > 1 && (
              <span aria-hidden="true" className="text-xs text-[#526158]">
                …
              </span>
            )}
            {number === page ? (
              <span
                aria-current="page"
                aria-label={`${number}ページ目`}
                className={`${pageNumberClass} border-[#20372f] bg-[#20372f] font-semibold text-[#f8f5ee]`}
              >
                {number}
              </span>
            ) : (
              <Link
                href={href(number)}
                aria-label={`${number}ページ目`}
                className={`${pageNumberClass} border-[#849487]/45 text-[#20372f] transition-colors hover:border-[#849487] hover:bg-[#e9e3d7]`}
              >
                {number}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
