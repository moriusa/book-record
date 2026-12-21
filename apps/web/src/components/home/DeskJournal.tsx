import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState } from "react";
import {
  RiArrowRightLine,
  RiArrowDownSLine,
  RiEyeLine,
  RiEyeOffLine,
} from "react-icons/ri";
import type { Book } from "@/types/book";
import { getBookAuthorLabel } from "@/lib/getBookAuthorLabel";
import { getBookHref } from "@/lib/getBookHref";
import type { Daylight } from "./ReadingWindow";

const prompts: Record<Daylight, string> = {
  morning: "この先、何が起こると思う？",
  day: "ふと手を止めたのは、どんな一節？",
  evening: "今日、いちばん心に残った場面は？",
  night: "明日の自分に、どんな言葉を残す？",
};

function TitleOrnament({ time }: { time: Daylight }) {
  return (
    <svg
      className="journal-ornament"
      viewBox="0 0 190 36"
      aria-hidden="true"
      fill="currentColor"
    >
      {[false, true].map((mirror) => (
        <g
          key={String(mirror)}
          transform={mirror ? "translate(190 0) scale(-1 1)" : undefined}
        >
          <path
            stroke="currentColor"
            strokeWidth="1.25"
            fill="none"
            d="M6 18h26Q52 18 61 22T80 19"
          />
          <path
            d="M1 18l5-3 5 3-5 3ZM32 18q9-2 15-11 0 10-15 11m13 1q4-9 13-10-1 9-13 10M38 18q9-1 15 10-10 0-15-10m16 3q10-1 15 10-10 0-15-10m6 1q1-10 12-13-1 11-12 13"
            fill="#4d7462"
          />
          <circle cx="27" cy="12" r="2.2" />
          <circle cx="73" cy="27" r="1.7" />
        </g>
      ))}
      {time === "night" ? (
        <path d="M99 3a15 15 0 1 0 10 25Q90 25 99 3Zm7 2q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8" />
      ) : time === "day" ? (
        <>
          <circle cx="95" cy="18" r="9" />
          <circle
            cx="95"
            cy="18"
            r="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeDasharray="2 5.33"
          />
        </>
      ) : (
        <>
          <path
            d="M83 22a12 12 0 0 1 24 0Z"
            fill={time === "evening" ? "#b85537" : "currentColor"}
          />
          <path
            d="M80 24h30m-24 4h18m-14 4h10M95 2v5m-13 0 4 4m18 0 4-4"
            stroke="currentColor"
            strokeWidth="1.6"
            fill="none"
          />
        </>
      )}
    </svg>
  );
}

function WritingQuill() {
  return (
    <svg viewBox="0 0 40 36" aria-hidden="true" className="journal-quill">
      <g fill="currentColor" className="journal-feather">
        <path d="M7 29Q6 17 17 10l-1 6 4-8Q27 3 36 2l-5 11-7 3 6-1q-2 5-9 7l-7 1 5 1q-5 5-12 5" />
        <path d="M6 30 28 10" stroke="#18473c" strokeWidth="1.6" />
        <path
          d="M2 34 17 21"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M9 32q10-2 14-1t13-1"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.5"
        pathLength="1"
        className="journal-stroke"
      />
    </svg>
  );
}

function InkBottle() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className="journal-ink">
      <path fill="#945b32" d="M9 2h10v6H9Z" />
      <path fill="#18473f" d="M7 6h14v3h-1v2l4 5v9H4v-9l4-5V9H7Z" />
      <path
        fill="#f4d395"
        d="M8 8h12v2H8Zm6 5q.8 5 5 6-4.2 1-5 5-1-4-5-5 4-1 5-6"
      />
    </svg>
  );
}

function MemoText({ text, id }: { text: string; id: string }) {
  const note = useRef<HTMLParagraphElement>(null);
  const [long, setLong] = useState(false);
  const [expanded, setExpanded] = useState(false);
  useLayoutEffect(() => {
    const el = note.current;
    if (!el) return;
    if (expanded) {
      el.scrollIntoView({ block: "nearest" });
      return;
    }
    el.scrollTop = 0;
    const measure = () => setLong(el.scrollHeight > el.clientHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [expanded, text]);
  return (
    <>
      {long && (
        <button
          className="journal-expand"
          type="button"
          aria-controls={id}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "折りたたむ" : "全文を読む"}
          <RiArrowDownSLine aria-hidden="true" />
        </button>
      )}
      <p
        id={id}
        ref={note}
        className={expanded ? "journal-full" : "line-clamp-3"}
        tabIndex={expanded ? 0 : undefined}
      >
        {text}
      </p>
    </>
  );
}

export default function DeskJournal({
  book,
  time,
  hideMemo,
  onToggleMemo,
}: {
  book: Book;
  time: Daylight;
  hideMemo: boolean;
  onToggleMemo: () => void;
}) {
  const id = useId();
  const href = getBookHref(book);
  const memo = book.review?.trim() ? book.review : null;
  return (
    <>
      <div className="room-title" aria-live="polite" aria-atomic="true">
        <TitleOrnament time={time} />
        <Link href={href} title={book.title}>
          <h3 className="line-clamp-3">{book.title}</h3>
          <p className="room-author line-clamp-2">
            {getBookAuthorLabel(book.author)}
          </p>
        </Link>
      </div>
      <div className="room-actions">
        <Link className="room-primary" href={`/bookshelf/edit/${book.id}`}>
          <WritingQuill />
          記録を書く
        </Link>
        <Link className="room-more" href={href}>
          詳細を見る <RiArrowRightLine aria-hidden="true" />
        </Link>
      </div>
      <div
        className="room-note"
        data-empty={!memo}
        data-hidden={!!memo && hideMemo}
      >
        <h4>
          <InkBottle />
          {memo ? "自分のメモ" : "書き出しのヒント"}
        </h4>
        {memo ? (
          <>
            <button
              type="button"
              className="journal-disclosure"
              onClick={onToggleMemo}
              aria-expanded={!hideMemo}
              aria-label={hideMemo ? "自分のメモを表示" : "自分のメモを隠す"}
            >
              {hideMemo ? (
                <RiEyeOffLine aria-hidden="true" />
              ) : (
                <RiEyeLine aria-hidden="true" />
              )}
              {hideMemo ? "表示" : "隠す"}
            </button>
            {!hideMemo && <MemoText key={book.id} id={id} text={memo} />}
          </>
        ) : (
          <p>{prompts[time]}</p>
        )}
      </div>
    </>
  );
}
