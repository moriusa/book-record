import { FrontBib, FrontCollar, FrontPortrait, Tail } from "./BookshopCat";
import styles from "./RequireLogin.module.css";

export function LibraryKey() {
  return (
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      transform="rotate(45)"
    >
      <circle cy="-7" r="5" />
      <path d="M0-2v15m0-2h5V8H3" />
      <path fill="currentColor" stroke="none" d="M0-10 2-7 0-4-2-7Z" />
    </g>
  );
}

function Star({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <path
      fill="#ffda87"
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M0-1Q.1-.13.72 0 .1.13 0 1-.1.13-.72 0-.1-.13 0-1"
    />
  );
}

function MoonlitTown() {
  return (
    <>
      <path
        fill="#204c50"
        stroke="#d7ad68"
        strokeWidth="2"
        d="M56 330V239a204 204 0 0 1 408 0v91Z"
      />
      <path
        fill="none"
        stroke="#bf9352"
        d="M48 330V239a212 212 0 0 1 424 0v91"
      />
      <path fill="#ffda87" d="M164 108a31 31 0 1 0 28 47 34 34 0 0 1-28-47" />
      <g className={styles.twinkle}>
        <Star x={213} y={90} size={8} />
        <Star x={339} y={130} size={12} />
        <Star x={140} y={196} size={7} />
      </g>
      <Star x={404} y={158} size={6} />
      <Star x={185} y={181} size={5} />
      <path
        stroke="#f4d591"
        strokeWidth="3"
        d="M109 169h.1M185 122h.1M236 71h.1M296 87h.1M378 148h.1M320 164h.1M197 154h.1M122 178h.1M405 184h.1M373 117h.1"
      />
      <path fill="#e0bf7d" d="M343 115q-15-11-40-17 25 3 40 17" />
      <path
        fill="#49736b"
        d="M57 245q51-64 105-29t105-3q58-46 103-16t93 40v70H57Z"
      />
      <path fill="#285749" d="M58 251q97-5 140-44t113 19q44 27 152 17v82H58Z" />
      <path
        fill="#133835"
        d="M70 300v-63l25-20 25 20v10l22-17 22 17v-28l21-17 21 17v81Zm272 0v-47l28-20v-24l18-15 18 15v17l21-16 21 16v74Z"
      />
      <path
        stroke="#f9ca77"
        strokeWidth="5"
        strokeLinecap="butt"
        strokeDasharray="4 6"
        d="M89 242h19m62-18h25m-20 10h15m186-19h21m-21 9h8m15 18h23"
      />
    </>
  );
}

function Volumes({ right = false }: { right?: boolean }) {
  const books = right
    ? ([
        [34, 142, "#a4472b"],
        [25, 118, "#366963"],
        [36, 125, "#ce9651"],
        [28, 94, "#3c555a"],
        [31, 87, "#74362a"],
      ] as const)
    : ([
        [29, 124, "#44645c"],
        [32, 147, "#823c2a"],
        [27, 99, "#c08844"],
        [36, 113, "#2b615c"],
        [24, 78, "#aa5134"],
      ] as const);
  let edge = 42;
  return (
    <g transform={right ? "translate(520) scale(-1 1)" : undefined}>
      {books.map(([width, height, color], i) => {
        const x = edge;
        edge += width;
        return (
          <g key={x} transform={`translate(${x} ${332 - height})`}>
            <rect
              width={width}
              height={height}
              rx="3"
              fill={color}
              stroke="#102d2a"
              strokeWidth="2"
            />
            <path fill="#14231f" opacity=".25" d={`M1 4h4v${height - 7}H1Z`} />
            <path
              stroke="#f2c77c"
              strokeWidth="2"
              d={`M3 11H${width - 3}M3 16H${width - 3}M3 ${height - 10}H${width - 3}`}
            />
            {i % 2 === 0 ? (
              <Star x={width / 2} y={31} size={7} />
            ) : (
              <rect
                x="7"
                y="24"
                width={width - 14}
                height="37"
                fill="none"
                stroke="#e2b56c"
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

function Librarian() {
  return (
    <g transform="translate(260 94) scale(1.5)">
      <Tail d="M34 136C87 121 42 63 62 56Q72 53 74 65" />
      <path
        fill="#102829"
        stroke="#e6cf9f"
        strokeWidth="1.6"
        d="M-42 158Q-44 85-34 77L-22 66l4-14h36l4 14 12 11Q44 85 42 158Z"
      />
      <FrontBib />
      <FrontCollar />
      <g transform="rotate(-6 0 57)">
        <FrontPortrait />
      </g>
      <rect
        x="-34"
        y="87"
        width="68"
        height="72"
        rx="3"
        fill="#9b412b"
        stroke="#edbc70"
        strokeWidth="1.4"
      />
      <path fill="#b75536" stroke="#f0c17c" d="M-26 92h55v62h-55Z" />
      <path stroke="#6d3121" d="M-29 89v68" />
      <circle cx="1" cy="123" r="20" fill="#843923" stroke="#eac07e" />
      <g transform="translate(1 123)" color="#ffdd96">
        <g className={styles.key}>
          <LibraryKey />
        </g>
      </g>
      <Star x={-22} y={123} size={3} />
      <Star x={24} y={123} size={3} />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path
            fill="#f5e6bf"
            stroke="#b99963"
            d="M13 90C13 76 33 76 33 90Q33 96 23 96T13 90Z"
          />
          <path stroke="#b99963" d="M20 95v-4m6 4v-4" />
        </g>
      ))}
    </g>
  );
}

export default function ShelfInvitation() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 520 460"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <MoonlitTown />
      <Librarian />
      <Volumes />
      <Volumes right />
      <path
        fill="#945333"
        stroke="#efbf72"
        strokeWidth="2"
        d="M26 332h468v11H26Z"
      />
      <path fill="#743e26" stroke="#c79353" d="M40 344h440l-9 9H49Z" />
      <g className={styles.ornaments}>
        <Star x={260} y={65} size={11} />
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(260 0) scale(${side} 1)`}>
            <path
              fill="none"
              stroke="#cfa763"
              strokeWidth="1.5"
              d="M223 115V37h-78M27 397h75q56 0 77-27"
            />
            <path
              fill="#cfa763"
              d="M115 396q11-17 25-18-5 14-25 18m23-3q14 0 23 12-17 2-23-12m11-5q2-16 14-23 0 15-14 23m10-5q15-4 25 5-13 5-25-5m12-6q9-16 27-13-8 12-27 13"
            />
            <Star x={203} y={57} size={10} />
            <Star x={17} y={397} size={5} />
          </g>
        ))}
        <Star x={260} y={397} size={13} />
      </g>
    </svg>
  );
}
