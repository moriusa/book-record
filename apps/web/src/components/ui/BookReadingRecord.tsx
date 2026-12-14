import { FaRegStar, FaStar } from "react-icons/fa";
import type { Book } from "@/types/book";

const statusLabels = {
  WANT_TO_READ: "読みたい",
  READING: "読んでいる",
  COMPLETED: "読み終わった",
  ON_HOLD: "積読",
};

type Props = {
  book: Pick<Book, "status" | "rating" | "review">;
};

export default function BookReadingRecord({ book }: Props) {
  const rating = book.rating;
  const hasRating = rating !== null && rating > 0;

  return (
    <dl className="mt-3 divide-y divide-[#344941]/12 border-y border-[#344941]/12">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-2 gap-y-1 py-2">
        <dt className="text-xs text-[#526158]">読書ステータス</dt>
        <dd className="text-sm font-medium text-[#293630]">
          {statusLabels[book.status]}
        </dd>
      </div>
      {hasRating && (
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-2 gap-y-1 py-2">
          <dt className="text-xs text-[#526158]">この本の評価</dt>
          <dd className="flex min-h-6 items-center gap-2">
            <span className="sr-only">5点満点中{rating}点</span>
            <span
              aria-hidden="true"
              className="flex items-center gap-0.5 text-xs text-[#79612f]"
            >
              {Array.from({ length: 5 }, (_, index) =>
                index < rating ? (
                  <FaStar key={index} />
                ) : (
                  <FaRegStar key={index} />
                ),
              )}
            </span>
            <span
              aria-hidden="true"
              className="text-sm font-semibold tabular-nums text-[#293630]"
            >
              {rating}
              <span className="ml-0.5 text-xs font-normal text-[#526158]">
                / 5
              </span>
            </span>
          </dd>
        </div>
      )}
      {book.review && (
        <div className="py-3">
          <dt className="text-xs text-[#526158]">感想・メモ</dt>
          <dd className="mt-1.5 text-sm leading-7 whitespace-pre-wrap wrap-anywhere text-[#293630]">
            {book.review}
          </dd>
        </div>
      )}
    </dl>
  );
}
