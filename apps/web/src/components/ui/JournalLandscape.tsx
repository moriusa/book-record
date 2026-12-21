import type { BookStatus } from "@/types/book";

// The four landscapes continue the tiny scenes on the bookshelf bookmarks.
const scenes = {
  WANT_TO_READ: (
    <>
      <path
        fill="var(--ridge)"
        d="M-220 40V28Q-20 8 49 22Q92 30 124 40ZM268 40Q330 17 400 22T580 16V40Z"
      />
      <path
        fill="currentColor"
        d="M167 37q25 2 53-1l-8 7h-37ZM197 9v25l-25 1Zm3 6 16 18-16 1Z"
      />
      <path fill="var(--foil)" d="M196 8V2l13 3ZM172 35l25-26-5 8Z" />
    </>
  ),
  READING: (
    <>
      <path
        fill="var(--ridge)"
        d="M-220 40V22Q-16 2 105 32T219 33Q289 12 380 28T580 15V40Z"
      />
      <path
        fill="currentColor"
        d="M163 42V24l-5 3 20-17 9 8v-6h5v10l7 6-6-2v16Zm30-15h24v15h-24Zm-4-8h19l13 9h-23ZM129 44q51-9 100 0Z"
      />
      <path fill="var(--foil)" d="M169 27h5v6h-5Zm11 0h5v6h-5Zm23 4h5v5h-5Z" />
      <path
        fill="none"
        stroke="var(--ridge)"
        strokeWidth="1.6"
        strokeLinecap="round"
        d="M190 8c1-6 21 2 24-6"
      />
    </>
  ),
  COMPLETED: (
    <>
      <path
        fill="var(--ridge)"
        d="M-220 40V10Q-37 8 93 40ZM127 40q42-24 97-10t95-2Q399 9 580 25V40Z"
      />
      <defs>
        <linearGradient id="journal-lighthouse-beam">
          <stop stopColor="var(--foil)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--foil)" stopOpacity=".72" />
        </linearGradient>
      </defs>
      <path fill="url(#journal-lighthouse-beam)" d="M190 11 65 1v24l125-11Z" />
      <path
        fill="currentColor"
        d="M181 39l5-20h12l5 20Zm1-24h20v4h-20Zm4 0V9h12v6Zm-3-6 9-7 9 7Z"
      />
      <path fill="var(--foil)" d="M188 10h8v5h-8Zm2 14h4v6h-4Z" />
      <path fill="currentColor" d="M126 46q37-17 66-12t54 12Z" />
    </>
  ),
  ON_HOLD: (
    <>
      <path
        fill="var(--ridge)"
        d="M-220 40V5L0 22l35 13 32-14 36 19 55-29 88 29 37-20 37 16 46-18 214 10v12Z"
      />
      <path
        fill="currentColor"
        d="m101 48 52-22 10 4 34-28 28 26 13-9 38 29Z"
      />
      <path
        fill="var(--foil)"
        d="m174 21 23-19 19 18-14-7-4 6-5-6Zm55 4 9-6 9 7-8-3Z"
      />
    </>
  ),
} satisfies Record<BookStatus, React.ReactNode>;

export default function JournalLandscape({ status }: { status: BookStatus }) {
  return (
    <>
      <svg
        className="journal-moon"
        viewBox="0 0 54 102"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M24 27a15 15 0 1 0 16 21A17 17 0 0 1 24 27Z" />
        <path d="M35 17q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8ZM16 67l2 3-2 3-2-3Z" />
        <circle cx="7" cy="12" r="1.3" />
        <circle cx="46" cy="63" r="1.3" />
        <circle cx="32" cy="89" r="1" />
      </svg>
      <div className="journal-horizon" aria-hidden="true">
        <JournalHorizon status={status} />
      </div>
    </>
  );
}

export function JournalHorizon({ status }: { status: BookStatus }) {
  return (
    <svg
      viewBox="0 0 360 56"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      <path
        fill="var(--foil)"
        d="M54 9q1 6 5 7-4 1-5 7-1-6-5-7 4-1 5-7Zm207 2 2 3-2 3-2-3Zm-147 16 2 2-2 2-2-2ZM302 4l1 2-1 2-1-2Z"
      />
      <g fill="var(--foil)">
        <circle cx="14" cy="9" r="1" />
        <circle cx="92" cy="15" r=".8" />
        <circle cx="251" cy="23" r=".9" />
        <circle cx="329" cy="14" r="1.2" />
      </g>
      <path fill="var(--water)" d="M-220 40H580V56H-220Z" />
      {scenes[status]}
      <path
        fill="currentColor"
        d="M-220 3Q-118 38-70 24T77 41l44 15h-341ZM259 56q66-33 109-30t129-10l83-3v43Z"
      />
      <path
        fill="currentColor"
        d="M14 37l8-14h-4l9-16 9 16h-4l8 14Zm20 4 7-12h-3l6-12 6 12h-3l7 12Zm255 5 8-14h-3l7-14 7 14h-3l8 14Zm17-6 8-14h-4l7-13 7 13h-3l7 14Z"
      />
      <path
        fill="var(--foil)"
        opacity=".78"
        d="M89 44h27l-14 1Zm66 3h30l-20 1Zm21 4h44l-27 1Zm49-6h32l-14 1Zm-14 3h14l-5 1Z"
      />
    </svg>
  );
}
