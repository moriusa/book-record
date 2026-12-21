import ShelfNight from "./ShelfNight";
import type { ReactNode } from "react";
import type { Book, FilterStatus, ViewMode } from "@/types/book";

const headings: Record<FilterStatus, string> = {
  ALL: "わたしの本棚",
  READING: "読んでいる本",
  COMPLETED: "読み終えた本",
  WANT_TO_READ: "読みたい本",
  ON_HOLD: "積読の本棚",
};

// The first seven titles form a small, repeatable printer's ornament.
function Constellation({ books }: { books: Pick<Book, "title">[] }) {
  const stars = books.slice(0, 7).map(({ title }, index, row) => {
    let seed = 0;
    for (const char of title) seed = (seed * 31 + char.charCodeAt(0)) % 997;
    return {
      x: 60 + (index - (row.length - 1) / 2) * 17,
      y: 7 + (seed % 16),
      size: 2.6 + (seed % 4) * 0.6,
    };
  });

  return (
    <svg viewBox="0 0 120 30" aria-hidden="true" className="shelf-stars">
      <polyline
        points={stars.map(({ x, y }) => `${x},${y}`).join(" ")}
        stroke="currentColor"
        strokeWidth=".85"
        opacity=".65"
        fill="none"
      />
      {stars.map(({ x, y, size }) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${size})`}
          d="M0-1.25 Q.1-.1 1 0 Q.1.1 0 1.25 Q-.1.1-1 0 Q-.1-.1 0-1.25"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

export default function ShelfEdition({
  books,
  filterStatus,
  viewMode = "GRID",
  children,
}: {
  books?: Pick<Book, "title">[];
  filterStatus: FilterStatus;
  viewMode?: ViewMode;
  children: ReactNode;
}) {
  return (
    <div
      className="shelf-edition"
      data-view={viewMode}
      data-status={filterStatus}
    >
      <div className="shelf-frame" aria-hidden="true">
        {["nw", "ne", "sw", "se"].map((corner) => (
          <svg key={corner} viewBox="0 0 48 48" fill="none">
            <path
              stroke="currentColor"
              d="M0 46Q1 12 14 14Q13 1 46 0M0 28Q8 24 8 8Q24 8 28 0"
            />
            <path
              fill="currentColor"
              d="M0 7L7 0H0ZM9 9Q22 12 24 24Q12 22 9 9"
            />
          </svg>
        ))}
      </div>
      <div className="shelf-frontispiece">
        <ShelfNight status={filterStatus} empty={books?.length === 0} />
        {books?.length ? (
          <Constellation key={filterStatus} books={books} />
        ) : (
          <span className="shelf-stars" aria-hidden="true">
            ✧　✦　✧
          </span>
        )}
        <p>{headings[filterStatus]}</p>
        <span className="shelf-count" aria-live="polite" aria-atomic="true">
          {books ? `${books.length.toLocaleString("ja-JP")} 冊` : "読み込み中"}
        </span>
      </div>
      <div className="shelf-pages">{children}</div>
      <div aria-hidden="true" className="shelf-imprint">
        つみほん
      </div>
    </div>
  );
}
