import type { FilterStatus } from "@/types/book";
import { StatusSeal } from "./StatusSeal";

// Small silhouettes printed at the edge of each bookmark.
const scenes = {
  ALL: (
    <path d="M1 42l5-9H3l6-10H6l6-14 6 14h-3l6 10h-3l5 9Zm16 1 6-10h-3l5-11 5 11h-3l6 10Z" />
  ),
  WANT_TO_READ: (
    <>
      <path d="M3 41 28 18v20Zm27-27v24h12ZM3 43h41l-7 7H11Z" />
      <path className="marker-light" d="M28 14V6l12 4Z" />
    </>
  ),
  READING: (
    <>
      <path d="M5 51V32L1 34l15-15 6 6v-6h5v11l4 4-4-2v15Zm25-4V36h12v9Z" />
      <path
        className="marker-light"
        d="M10 34h5v6h-5zm8 0h5v6h-5zm15 5h5v4h-5Z"
      />
    </>
  ),
  COMPLETED: (
    <>
      <path d="M3 50 9 23h14l5 23ZM5 22h22l-2-4H7ZM6 9l10-8 10 8ZM10 9h12v9H10Z" />
      <path
        className="marker-light"
        d="M13 11h6v6h-6zm-5 0L-16 6v15L8 17Zm6 16h4v6h-4Z"
      />
    </>
  ),
  ON_HOLD: (
    <>
      <path d="M-5 43 12 24l5 6 10-17 22 33Z" />
      <path className="marker-light" d="m20 25 7-12 8 12-6-3-2 4-3-4Z" />
    </>
  ),
} satisfies Record<FilterStatus, React.ReactNode>;

export function StatusBookmark({ status }: { status: FilterStatus }) {
  return (
    <>
      <span className="marker-print" aria-hidden="true">
        <svg
          className="marker-hills"
          viewBox="0 0 100 22"
          preserveAspectRatio="none"
        >
          <path d="M0 5Q17 4 42 14L65 20H0Z" />
          <path d="M0 10Q26 21 62 13Q79 7 100 8V22H0Z" />
        </svg>
        <svg className="marker-scene" viewBox="0 0 44 56">
          {scenes[status]}
        </svg>
      </span>
      <StatusSeal status={status} className="marker-seal" />
    </>
  );
}

export function ShelfLens() {
  return (
    <svg
      className="shelf-lens"
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle cx="13" cy="13" r="10" />
      <path d="m21 19 8 7q2 3-2 4l-8-9Z" strokeLinejoin="round" />
      <path
        className="lens-star"
        fill="#b26332"
        stroke="none"
        d="M13 5q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8Z"
      />
    </svg>
  );
}

export function SearchTrain() {
  return (
    <svg className="shelf-train" aria-hidden="true" viewBox="0 0 162 38">
      <path stroke="#b69a60" d="M0 35h161m-128-3h19m-35-4h27" />
      <g fill="currentColor">
        <path d="M54 16h31v15H54Zm35 0h31v15H89Zm35-3h13v6h9v-6h-2V9h9v4h-2v7l6 9h-33Z" />
        <path
          stroke="#ffdb94"
          strokeWidth="7"
          strokeDasharray="4 3"
          d="M57 23h25m10 0h25m10-4h6"
        />
        {[60, 79, 95, 114, 131, 144].map((cx) => (
          <circle key={cx} cx={cx} cy="31" r="3.6" stroke="#fbf4df" />
        ))}
        <path
          d="M148 7q-6-9-26-3-13 4-31-1 14 9 34 4 15-4 23 0"
          fill="#91a497"
        />
      </g>
    </svg>
  );
}
