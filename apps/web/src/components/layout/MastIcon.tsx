const artwork = {
  "/": (
    <>
      <path d="M3 17 16 6l13 11M7 15v13h18V15m-13 13v-9h8v9" />
      <path className="mast-foil" d="M24 2a5 5 0 1 0 6 7q-6 0-6-7" />
    </>
  ),
  "/bookshelf": (
    <>
      <path d="M2 28h28M5 26V8h6v18m0 0V4h6v22m1-16 5-2 6 17-5 2Z" />
      <path className="mast-detail" d="M6 13h4m2-4h4m-4 13h4m5-8 3-1" />
    </>
  ),
  "/books/search": (
    <>
      <circle cx="13" cy="13" r="9.5" />
      <path d="m20 20 2 2m-1 1 2-2 6 6-2 2Z" />
      <path className="mast-foil" d="M13 6q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7" />
    </>
  ),
  "/bookshelf/stats": (
    <>
      <path d="M3 28h26M6 24v-7h4v7m4 0V12h4v12m4 0V7h4v17" />
      <path className="mast-foil" d="M8 1q1 6 6 7-5 1-6 6-1-5-6-6 5-1 6-7" />
    </>
  ),
  "/guides": (
    <>
      <path d="M4 7q6-2 12 2 6-4 12-2v19q-6-2-12 2-6-4-12-2Zm12 2v19" />
      <path className="mast-foil" d="M20 6h5v12l-2.5-2-2.5 2Z" />
    </>
  ),
  "/blog": (
    <>
      <path d="M5 28 21 11M9 24Q8 9 28 4l-3 10-6 3 4 1q-5 6-14 6Z" />
      <path className="mast-detail" d="M15 28h12" />
    </>
  ),
  "/bookshelf/lists": (
    <>
      <path d="M7 5h18v23H7Zm-3 5h5m-5 6h5m-5 6h5m4-9h8m-8 5h8m-8 5h5" />
      <path className="mast-foil" d="M17 3h6v7l-3-2-3 2Z" />
    </>
  ),
  "/bookshelf/collections": (
    <>
      <path d="m10 19-4 10 5-2 3 3 2-8 2 8 3-3 5 2-4-10" />
      <circle cx="16" cy="12" r="10" />
      <path
        className="mast-foil"
        d="m16 5 2 4.5 5 .5-4 3.5 1 5-4-2.5-4 2.5 1-5L9 10l5-.5Z"
      />
    </>
  ),
  "/reading-quiz": (
    <>
      <circle cx="16" cy="16" r="13" />
      <path d="M16 3v3m0 20v3M3 16h3m20 0h3M13 13l10-4-4 10-10 4Z" />
      <path className="mast-foil" d="M13 13l10-4-4 10Z" />
    </>
  ),
  "/updates": (
    <>
      <path d="M5 21h22l-3-5v-4a8 8 0 0 0-16 0v4Zm8 4a3 3 0 0 0 6 0" />
      <path className="mast-foil" d="M16 7q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6" />
    </>
  ),
  "/faq": (
    <>
      <path d="M4 6h24v17H16l-7 5v-5H4Z" />
      <path className="mast-detail" d="M13 12a3 3 0 1 1 4 3q-1 0-1 1m0 3v.2" />
    </>
  ),
  "/contact": (
    <>
      <path d="M3 7h26v18H3Zm0 0 13 11L29 7M3 25l9-10m17 10-9-10" />
      <circle className="mast-foil" cx="16" cy="18" r="3.5" />
    </>
  ),
  "/privacy": (
    <>
      <rect x="6" y="13" width="20" height="15" rx="2" />
      <path d="M10 13V9a6 6 0 0 1 12 0v4" />
      <path className="mast-foil" d="M15 21a2.6 2.6 0 1 1 2 0l1 4h-4Z" />
    </>
  ),
  "/terms": (
    <>
      <path d="M6 3h13l7 7v19H6Zm13 0v8h7M11 13h4m-4 5h10" />
      <path className="mast-detail" d="m12 23 2.5 2.5L20 21" />
    </>
  ),
  login: (
    <>
      <circle cx="22" cy="10" r="7.5" />
      <path d="M17 15 3 29m2.5-2.5 4 4M10 22l3 3" />
      <path
        fill="currentColor"
        stroke="none"
        d="M22 5q.5 4.5 4 5-3.5.5-4 5-.5-4.5-4-5 3.5-.5 4-5"
      />
    </>
  ),
  logout: (
    <>
      <path d="M21 10.5a8.5 8.5 0 0 0-17 0v17.5h17v-4" />
      <path
        className="mast-foil"
        d="M12.5 5q.4 3.4 3.5 4-3.1.6-3.5 4-.4-3.4-3.5-4 3.1-.6 3.5-4"
      />
      <path className="exit-arrow" d="M12 17.5h17m-5-5 5 5-5 5" />
    </>
  ),
  contents: (
    <>
      <path d="M8 5h18v23H8a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Zm-3 20q0-3 3-3h18M10 5v17m4-10h7m-7 5h7" />
      <path className="mast-foil" d="M18 3h5v7l-2.5-2-2.5 2Z" />
    </>
  ),
};

export default function MastIcon({ item }: { item: keyof typeof artwork }) {
  return (
    <svg
      className="mast-icon"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {artwork[item]}
    </svg>
  );
}
