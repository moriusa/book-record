import { RiStarFill, RiStarLine } from "react-icons/ri";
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
    <dl className="journal">
      <div className="journal-seal" data-status={status}>
        <dt className="sr-only">読書ステータス</dt>
        <dd>
          <StatusStamp status={status} />
          <span className="sr-only">{option?.label}</span>
          <span aria-hidden="true">{option?.compact ?? option?.label}</span>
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
      {status === "COMPLETED" && completedAt && (
        <div className="journal-date">
          <dt>読了日</dt>
          <dd>
            <time dateTime={completedAt}>
              {completedAt.replaceAll("-", ".")}
            </time>
          </dd>
        </div>
      )}
      <div className="journal-note">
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
      </div>
    </dl>
  );
}
