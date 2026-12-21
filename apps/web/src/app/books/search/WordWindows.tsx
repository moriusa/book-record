import { useRef, useState, useSyncExternalStore } from "react";
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiArrowGoBackLine,
} from "react-icons/ri";
import type { BookSearchInput } from "./hooks/useBookSearch";
import { everyday, landscapes, stories } from "./WordScenes";

const pages = landscapes.length;

// Count calendar days in the reader's time zone, even across daylight saving changes.
function localDay() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}

function subscribeDay(refresh: () => void) {
  let timer: number;
  const update = () => {
    window.clearTimeout(timer);
    const tomorrow = new Date();
    tomorrow.setHours(24, 0, 0, 0);
    timer = window.setTimeout(
      update,
      Math.max(1, tomorrow.getTime() - Date.now()),
    );
    refresh();
  };
  update();
  document.addEventListener("visibilitychange", update);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", update);
  };
}

// Steps 1, 5 and 9 each visit all 14 entries once. Change their alignment
// every fortnight so the next round pairs the pictures with different words.
function trio(day: number, page: number) {
  const round = Math.floor(day / pages);
  const step = (day + page) % pages;
  return [
    landscapes[step],
    everyday[(step * 5 + round) % pages],
    stories[(step * 9 + round * 3 + Math.floor(round / pages)) % pages],
  ];
}

type Props = {
  onSearch: (input: BookSearchInput) => void;
  visible: boolean;
};

export function WordWindows(props: Props) {
  const day = useSyncExternalStore(subscribeDay, localDay, () => 0);
  return <DailyWindows key={day} day={day} {...props} />;
}

function DailyWindows({ onSearch, visible, day }: Props & { day: number }) {
  const [page, setPage] = useState(0);
  const firstWindow = useRef<HTMLButtonElement>(null);
  if (!visible) return null;
  const choices = trio(day, page);
  return (
    <section className="word-windows" aria-labelledby="window-title">
      <header>
        <h2 id="window-title">ことばから探す</h2>
        <div className="window-turn">
          <button
            type="button"
            aria-label="前の3枚"
            onClick={() => setPage((page + pages - 1) % pages)}
          >
            <RiArrowLeftLine aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setPage((page + 1) % pages)}>
            ほかの言葉 <RiArrowRightLine aria-hidden="true" />
          </button>
        </div>
      </header>
      <p className="sr-only" role="status" aria-atomic="true">
        {page === 0 ? "今日の3枚" : `${pages}組中${page + 1}組目`}、
        {choices.map(({ word }) => word).join("、")}
      </p>
      <div className="window-row">
        {choices.map(({ word, sky, scene: Scene }, index) => (
          <button
            ref={index === 0 ? firstWindow : undefined}
            type="button"
            key={word}
            aria-label={`「${word}」を含むタイトルを検索`}
            onClick={() => onSearch({ keyword: word, searchField: "title" })}
          >
            <span className="window-scene" style={{ background: sky }}>
              <svg viewBox="0 0 120 96" aria-hidden="true">
                <g fill="#ffe3a0">
                  <circle cx="31" cy="23" r="1.5" />
                  <circle cx="89" cy="26" r="1.4" />
                  <circle cx="47" cy="12" r="1" />
                  <circle cx="13" cy="48" r="1" />
                </g>
                <Scene />
              </svg>
            </span>
            <span>
              {word}
              <RiArrowRightLine aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>

      <div className="window-index">
        {page === 0 ? (
          <span>今日の3枚</span>
        ) : (
          <>
            <span>
              {page + 1} / {pages}
            </span>
            <button
              type="button"
              onClick={() => {
                setPage(0);
                requestAnimationFrame(() =>
                  firstWindow.current?.focus({ preventScroll: true }),
                );
              }}
            >
              <RiArrowGoBackLine aria-hidden="true" /> 今日の3枚に戻る
            </button>
          </>
        )}
      </div>
    </section>
  );
}
