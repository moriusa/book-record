// A moonlit grove framing the phone, kept clear of the video controls.
export function ShelfGrove() {
  return (
    <svg
      className="guide-grove"
      aria-hidden="true"
      viewBox="0 0 500 440"
      fill="none"
    >
      <path stroke="#bd9558" d="M45 398V218a205 205 0 0 1 410 0v180" />
      <path fill="#144440" d="M54 394V218a196 196 0 0 1 392 0v176Z" />
      <path fill="#f7d498" d="M101 114a19 19 0 1 0 16 28q-22 1-16-28Z" />
      <path fill="#3f6856" d="M54 235q79-57 183 6 109-103 209-56v205H54Z" />
      <path
        fill="#25514a"
        d="M54 214q60-12 149 57l107-19q53-42 136-31v173H54Z"
      />
      <path
        fill="#0b3531"
        d="M54 289q52-35 148-19l119 3q79-42 125-37v158H54Z"
      />
      {[false, true].map((flip) => (
        <g
          key={String(flip)}
          transform={flip ? "translate(500 0) scale(-1 1)" : undefined}
        >
          <g fill="#f4cd88">
            <path d="M92 166q1 10 7 11-6 1-7 11-1-10-7-11 6-1 7-11M146 77l3 6-3 6-3-6Z" />
            <circle cx="125" cy="193" r="2" />
            <circle cx="80" cy="152" r="2" />
            <circle cx="106" cy="82" r="3" />
          </g>
          <path fill="#0a302e" d="M143 395H43l-25-10 34-6-26-6q50-11 117-1Z" />
          <g stroke="#ba8843" strokeWidth="2.4">
            <path d="M120 388Q48 345 19 250M87 360Q62 287 87 209M65 334Q43 321 6 322M67 302Q65 251 40 228" />
          </g>
          <path
            fill="#42735d"
            d="M22 260Q0 251 9 221q23 19 13 39M35 296Q4 290 0 263q28 6 35 33M40 235q-18-9-10-32 15 13 10 32M53 322q-5-26 8-42 9 25-8 42M45 323q-29-11-39 6 24 10 39-6M75 355q-27-21-52-10 18 19 52 10"
          />
          <path
            fill="#cca354"
            d="M81 341q-1-32 36-41-4 32-36 41M76 297q1-31 29-38-6 31-29 38M81 254q-8-25 2-51 17 23-2 51M102 373q-5-20 20-30-2 27-20 30"
          />
          <g fill="#b85838">
            <circle cx="34" cy="246" r="6" />
            <circle cx="48" cy="255" r="5" />
            <circle cx="18" cy="307" r="6" />
            <circle cx="34" cy="312" r="4" />
          </g>
        </g>
      ))}
      <path
        fill="#ffda91"
        d="M395 113q2 17 13 19-11 2-13 19-2-17-13-19 11-2 13-19M413 142l4 6-4 7-4-7Z"
      />
      <path stroke="#ab8349" strokeWidth="1.5" d="M28 395h444M68 402h364" />
    </svg>
  );
}

export function GrowingBook() {
  return (
    <svg
      aria-hidden="true"
      className="guide-sprout"
      viewBox="0 0 116 76"
      fill="currentColor"
    >
      <path
        fill="#b05232"
        d="M8 37q26-4 50 12 24-16 50-12v29q-27-4-50 8Q35 62 8 66Z"
      />
      <path
        stroke="currentColor"
        strokeWidth="2"
        fill="#fffaea"
        d="M13 31q24-2 45 15 21-17 45-15v29q-24-2-45 9-21-11-45-9ZM58 46v23"
      />
      <path d="M57 45Q56 19 74 10 58 23 60 45ZM58 34Q38 34 35 15q21-1 23 19M63 22Q62 4 87 2 85 20 63 22Z" />
      <path
        fill="#bd8337"
        d="M20 6q1 9 7 10-6 1-7 10-1-9-7-10 6-1 7-10M95 10l4 7-4 7-4-7Z"
      />
    </svg>
  );
}
