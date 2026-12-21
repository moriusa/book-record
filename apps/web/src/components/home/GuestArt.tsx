import BookshopCat from "../ui/BookshopCat";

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

const cloth = ["#a85435", "#d09a56", "#477866", "#31595e"];
const spineHeights = [57, 46, 62, 50, 58];

function Bookcase({ right = false }: { right?: boolean }) {
  return (
    <g transform={right ? "translate(500 0) scale(-1 1)" : undefined}>
      <path fill="#082a29" d="M0 0h94v272H0Z" />
      <path fill="#174844" d="M81 0h13v272H81ZM0 16h81v8H0Z" />
      <path fill="none" stroke="#bf9256" d="M0 24h81M81 0v272m9 0V0" />
      {[95, 176, 257].map((base, row) => (
        <g key={base} transform={`translate(0 ${base})`}>
          {spineHeights.map((_, i) => {
            const n = (i + row * 2 + (right ? 1 : 0)) % spineHeights.length;
            const height = spineHeights[n];
            return (
              <g key={i} transform={`translate(${i * 15 + 3} ${-height})`}>
                <rect
                  width="13"
                  height={height}
                  rx="1"
                  fill={cloth[(i + row + (right ? 2 : 0)) % cloth.length]}
                />
                <path
                  fill="none"
                  stroke="#f3c879"
                  strokeWidth="1.5"
                  d={`M2 6h9M2 ${height - 6}h9`}
                />
                {n % 2 === 0 && (
                  <path fill="#f9d591" d="M2 9h9v2H2Zm4.5 10 3 5-3 5-3-5Z" />
                )}
              </g>
            );
          })}
          <path fill="#23514a" d="M0 0h81v8H0Z" />
          <path stroke="#ddb36b" strokeWidth="2" d="M0 0h81" />
        </g>
      ))}
    </g>
  );
}

export function ReadingStudy() {
  return (
    <svg
      aria-hidden="true"
      className="guest-study"
      viewBox="0 0 500 340"
      preserveAspectRatio="xMidYMid slice"
    >
      <path fill="#0c3935" d="M0 0h500v340H0Z" />
      <path
        fill="#132d40"
        stroke="#c59655"
        strokeWidth="2"
        d="M108 272V165a142 142 0 0 1 284 0v107Z"
      />
      <path
        stroke="#c59655"
        fill="none"
        d="M101 272V165a149 149 0 0 1 298 0v107"
      />
      <path fill="#fdda90" d="M194 56a25 25 0 1 0 24 33Q187 93 194 56Z" />
      <g fill="#ffdb8b" className="study-stars">
        <path d="M211 57q1 8 7 9-6 1-7 10-1-9-7-10 6-1 7-9M320 82q1 12 9 14-8 2-9 14-1-12-9-14 8-2 9-14M146 134q1 9 7 10-6 1-7 10-1-9-7-10 6-1 7-10" />
        <circle cx="232" cy="95" r="2" />
        <circle cx="285" cy="77" r="2" />
        <circle cx="163" cy="116" r="1.8" />
        <circle cx="248" cy="49" r="1.7" />
        <circle cx="361" cy="134" r="2" />
        <circle cx="303" cy="128" r="1.8" />
      </g>
      <path fill="#37605e" d="M109 179l43-19 55 20 93-28 42 16 49-20v97H109Z" />
      <path fill="#204c47" d="M109 177q48 4 80 29l110-24 92-17v79H109Z" />
      <path fill="#133d40" d="M109 212h282v60H109Z" />
      <path
        stroke="#bc9d68"
        strokeWidth="1.6"
        d="M140 223h49m-34 6h27m-29 8h19m-42 10h34m187-19h22m-38 8h26"
      />
      <g fill="#092d2d">
        {[
          [126, 211, 0.79],
          [145, 214, 0.59],
          [158, 213, 0.43],
          [352, 213, 0.48],
          [370, 212, 0.94],
        ].map(([x, y, s]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M-3 0v-12h-17l12-22h-8l11-18h-6L0-79l11 27H5l11 18H8l12 22H3V0Z"
          />
        ))}
        <path d="M109 201q26 4 59 14h-59Zm282-5q-35 7-63 19h63Z" />
      </g>
      <Bookcase />
      <Bookcase right />
      <path fill="#103d36" d="M0 272h500v68H0Z" />
      <path fill="#a46a36" d="M0 272h500v10H0Z" />
      <path stroke="#f6d082" strokeWidth="3" d="M0 272h500" />
      <path stroke="#bd9759" d="M0 285h500M25 310h177m96 0h177" />
      {[false, true].map((flip) => (
        <path
          key={String(flip)}
          transform={flip ? "translate(500) scale(-1 1)" : undefined}
          fill="#ecc57f"
          d="M217 301q1 7 7 9-6 2-7 9-1-7-7-9 6-2 7-9M197 310q-14 1-16-12 11 1 16 12m-17 0q-7 12-17 9 4-10 17-9Z"
        />
      ))}
      <svg x="139" y="102" width="232" height="218">
        <BookshopCat pose="keeper" />
      </svg>
    </svg>
  );
}
