import BookshopCat from "@/components/ui/BookshopCat";

function Pines() {
  return (
    <path
      fill="#092d2c"
      d="M0 138V83L12 52l-2 14 9 17-5-1 11 22-5-2 8 17 6-12-4 1 10-22 9 21-4-1 10 18 6-12-3 1 9-18 7 16-3-1 13 20h23l8-19-3 1 7-16 9 18-4-1 7 13h20l9-19-3 1 10-23 9 21-4-1 10 18 7-14-3 1 12-28 12 28-4-1 12 20 48 7v6Z"
    />
  );
}

function Observatory() {
  return (
    <svg
      viewBox="0 0 280 142"
      className="finder-observatory"
      aria-hidden="true"
    >
      <path fill="#416d60" d="M0 62q26-9 53 26t69 21q39-42 78-6t80 39H0Z" />
      <path fill="#214d48" d="M0 63q39 47 89 46t75 1q45-11 116 32H0Z" />
      <path
        stroke="#c3a56a"
        fill="none"
        d="M133 99q30-25 64 2t60 31M61 102Q35 98 21 82"
      />
      <g fill="#103034" stroke="#f0ca84" strokeWidth="2" strokeLinejoin="round">
        <path d="M67 115V81h54v38M67 82a27 27 0 1 1 54 0Z" />
        <path
          d="M88 55q-14 8-14 26M92 55q14 8 14 26M62 82h64v5H62Z"
          fill="#376160"
        />
        <path d="m100 62 43-28 7 12-46 22Z" />
        <path d="m137 35 7-4 10 16-7 4Z" fill="#e1b471" />
      </g>
      <path
        fill="#ffe3a0"
        d="M78 109V97a3 3 0 0 1 6 0v12Zm13 0V97a3 3 0 0 1 6 0v12Zm13 0V97a3 3 0 0 1 6 0v12Z"
      />
      <path fill="#123836" d="M29 142Q86 68 217 142Z" />
      <Pines />
      <g fill="#f7d58e">
        <path d="M25 32q9 0 10-12 1 12 10 12-9 1-10 12-1-11-10-12M183 20q6-1 7-10 1 9 7 10-6 1-7 10-1-9-7-10" />
        <path stroke="#d9ba7a" fill="none" d="m190 20 24 26 24-4 14 24" />
        <circle cx="214" cy="46" r="3" />
        <circle cx="238" cy="42" r="2" />
        <circle cx="252" cy="66" r="3" />
        <circle cx="75" cy="39" r="2" />
        <circle cx="110" cy="17" r="1.5" />
        <circle cx="171" cy="65" r="2" />
      </g>
    </svg>
  );
}

export function FinderSky({ compact }: { compact: boolean }) {
  return (
    <header className="finder-title">
      {!compact && (
        <>
          <Observatory />
          <svg
            className="finder-hills"
            viewBox="0 0 280 142"
            aria-hidden="true"
          >
            <path
              fill="#416d60"
              d="M0 142Q64 126 86 96t70-13q58 21 84-12t40-19V142Z"
            />
            <path
              fill="none"
              stroke="#c3a56a"
              d="M53 127q41-59 80-52m69 14 21-6"
            />
            <path fill="#214d48" d="M0 142q96-56 145-42t135-25v67Z" />
            <g transform="translate(280 0) scale(-1 1)">
              <Pines />
            </g>
            <g fill="#f7d58e">
              <path d="M62 48q8 0 9-11 2 11 10 11-8 1-10 12-1-11-9-12M220 28q6 0 7-9 1 9 7 9-6 1-7 9-1-8-7-9" />
              <circle cx="26" cy="83" r="2" />
              <circle cx="99" cy="21" r="2" />
              <circle cx="148" cy="33" r="1.5" />
              <circle cx="259" cy="44" r="2" />
            </g>
          </svg>
        </>
      )}
      <h1 id="book-search-heading">
        <svg
          className="finder-sky"
          viewBox="0 0 128 24"
          aria-hidden="true"
          fill="currentColor"
        >
          <path stroke="currentColor" d="M2 12h33m58 0h33" />
          <path d="M67 2a10 10 0 1 0 7 16A12 12 0 0 1 67 2ZM45 6q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6M83 6q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6" />
        </svg>
        本を探す
      </h1>
      <BookshopCat pose="search" />
    </header>
  );
}
