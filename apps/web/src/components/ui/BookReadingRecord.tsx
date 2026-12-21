import { RiStarFill, RiStarLine } from "react-icons/ri";
import JournalLandscape from "./JournalLandscape";
import { filterOptions, StatusStamp } from "./StatusStamp";
import type { Book } from "@/types/book";

const writingPrompts = {
  WANT_TO_READ: "この本のどこに惹かれましたか？",
  READING: "ここまでで、心に残った一節は？",
  COMPLETED: "本を閉じた今、どんな余韻が残っていますか？",
  ON_HOLD: "どんなときに、この本を開きたいですか？",
};

type Props = {
  book: Pick<Book, "status" | "rating" | "review" | "completedAt">;
};

export default function BookReadingRecord({ book }: Props) {
  const { status, rating, completedAt, review } = book;
  const option = filterOptions.find(({ value }) => value === status);
  const hasReview = Boolean(review?.trim());

  return (
    <>
      <div className="journal-band" data-status={status}>
        <dl className="journal-summary">
          <div className="journal-seal">
            <dt className="sr-only">読書ステータス</dt>
            <dd>
              <svg
                className="journal-rim"
                viewBox="0 0 112 112"
                fill="none"
                stroke="currentColor"
                aria-hidden="true"
              >
                <circle cx="56" cy="56" r="54" strokeWidth="1.6" />
                <circle cx="56" cy="56" r="51" strokeWidth=".8" />
                <circle
                  cx="56"
                  cy="56"
                  r="46.5"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeDasharray=".1 3.65"
                />
                <path
                  stroke="none"
                  fill="currentColor"
                  d="M21 49l3 5-3 5-3-5Zm70 0 3 5-3 5-3-5Z"
                />
                <path
                  className="journal-glint"
                  fill="currentColor"
                  stroke="var(--sky)"
                  strokeWidth="6"
                  paintOrder="stroke"
                  strokeLinejoin="round"
                  d="M92 4q1 11 9 12-8 1-9 12-1-11-9-12 8-1 9-12Zm12 16q1 6 5 7-4 1-5 7-1-6-5-7 4-1 5-7Z"
                />
              </svg>
              <StatusStamp status={status} />
              <span className="sr-only">{option?.label}</span>
              <span aria-hidden="true">{option?.compact ?? option?.label}</span>
              {status === "COMPLETED" && completedAt && (
                <time dateTime={completedAt}>
                  <span className="sr-only">読了日 </span>
                  {completedAt.replaceAll("-", ".")}
                </time>
              )}
            </dd>
          </div>
          <div className="journal-rating">
            <dt>この本の評価</dt>
            <dd>
              {rating !== null && rating > 0 ? (
                <>
                  <span className="sr-only">5点満点中{rating}点</span>
                  <span className="journal-stars" aria-hidden="true">
                    {Array.from({ length: 5 }, (_, index) =>
                      index < rating ? (
                        <RiStarFill key={index} />
                      ) : (
                        <RiStarLine key={index} />
                      ),
                    )}
                  </span>
                  <span aria-hidden="true">{rating} / 5</span>
                </>
              ) : (
                "未評価"
              )}
            </dd>
          </div>
        </dl>
        <JournalLandscape status={status} />
      </div>
      <dl className="journal-note">
        <dt>
          感想・メモ
          {!hasReview && <span className="journal-empty">未記入</span>}
        </dt>
        <dd className={hasReview ? undefined : "journal-prompt"}>
          {hasReview ? (
            review
          ) : (
            <>
              <span className="sr-only">書き出しのヒント。 </span>
              {writingPrompts[status]}
            </>
          )}
        </dd>
      </dl>
    </>
  );
}
