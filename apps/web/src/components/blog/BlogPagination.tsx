import Link from "next/link";
import { RiArrowLeftLine, RiArrowRightLine } from "react-icons/ri";
import { getBlogPageHref } from "@/lib/blogPagination";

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

  const center = Math.max(2, Math.min(page, totalPages - 1));
  const pages = [...new Set([1, center - 1, center, center + 1, totalPages])]
    .filter((number) => number >= 1 && number <= totalPages)
    .sort((a, b) => a - b);
  const href = (number: number) =>
    `${getBlogPageHref(path, number, keyword)}#${headingId}`;

  return (
    <nav aria-label="記事一覧のページ切り替え" className="journal-pager">
      <ol>
        {pages.map((number, index) => (
          <li key={number}>
            {index > 0 && number - pages[index - 1] > 1 && (
              <span className="page-gap" aria-hidden="true">
                …
              </span>
            )}
            {number === page ? (
              <span aria-current="page" aria-label={`${number}ページ目`}>
                {number}
              </span>
            ) : (
              <Link href={href(number)} aria-label={`${number}ページ目`}>
                {number}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <div className="journal-turns">
        {page > 1 && (
          <Link href={href(page - 1)} rel="prev">
            <RiArrowLeftLine aria-hidden="true" />
            前のページ
          </Link>
        )}
        <p>
          <span className="sr-only">
            全{totalPages}ページ中、{page}ページ目
          </span>
          <span aria-hidden="true">
            <strong>{page}</strong> / {totalPages}
          </span>
        </p>
        {page < totalPages && (
          <Link href={href(page + 1)} rel="next">
            次のページ
            <RiArrowRightLine aria-hidden="true" />
          </Link>
        )}
      </div>
    </nav>
  );
}
