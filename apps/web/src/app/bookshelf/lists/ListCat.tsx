import {
  CatCollar,
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Head,
  Tail,
} from "@/components/ui/BookshopCat";
import type { ListMotif } from "./ListArt";
import styles from "./ListTableau.module.css";

const ink = "#102829";
const cream = "#f5e6bf";
const rim = "#edd6a2";
const gold = "#ffda8c";

function Books({ wide = false }: { wide?: boolean }) {
  const start = wide ? 16 : 40;
  return (
    <>
      <g stroke="#eabd7b" strokeWidth="1.7">
        <path fill="#974331" d={`M174 171H${start}a8 8 0 0 0 0 16H174Z`} />
        <path
          fill="#306758"
          d={`M${start - 6} 188H173a7.5 7.5 0 0 1 0 15H${start - 6}Z`}
        />
      </g>
      <path
        fill="#ffebbd"
        d={`M172 175H${start + 5}a4 4 0 0 0 0 8H172ZM${start - 4} 192H166a3.5 3.5 0 0 1 0 7H${start - 4}Z`}
      />
      <path stroke="#c89b61" d="M59 179h88m-100 16h108" />
    </>
  );
}

function Spark({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <path
      fill={gold}
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M0-12Q1-2 9 0 1 2 0 12Q-1 2-9 0-1-2 0-12Z"
    />
  );
}

function Butterfly() {
  return (
    <>
      <path
        fill="none"
        stroke="#f0c577"
        strokeDasharray="1 6"
        strokeWidth="1.8"
        d="M15 87q27 2 28-15c0-16-20-11-12 2 9 15 36-5 18-25"
      />
      <g className={styles.butterfly}>
        <path
          fill="#ffe39b"
          d="M43 37Q20 38 19 11 44 15 43 37M45 37Q40 15 61 7q2 25-16 30"
        />
        <path
          fill="#e59856"
          d="M44 37Q20 30 24 44q11 12 20-7M44 37q18-13 21 0-1 13-21 0"
        />
        <path
          fill="none"
          stroke="#ffdd8c"
          strokeWidth="1.6"
          d="m40 27 5 17m-4-15 3-8m-3 8-7-5"
        />
      </g>
    </>
  );
}

function LookingUp({ reaching = false }: { reaching?: boolean }) {
  return (
    <>
      <g transform="translate(-407 -215)">
        <Tail
          d={
            reaching
              ? "M539 376C582 385 595 345 574 339Q558 336 562 352"
              : "M541 380C589 396 555 326 583 326Q596 326 593 340"
          }
        />
        {reaching && (
          <g>
            <path
              fill={ink}
              stroke={rim}
              strokeWidth="1.6"
              d="M490 321Q461 323 444 293C438 282 424 288 430 301Q450 344 485 340Z"
            />
            <path
              fill={cream}
              d="M447 298L444 293C438 282 424 288 430 301L434 308Q440 302 447 298Z"
            />
          </g>
        )}
        <path
          fill={ink}
          stroke={rim}
          strokeWidth="1.6"
          d="M483 294Q469 323 480 352L478 376Q468 376 468 385H536Q549 383 549 363Q549 329 512 307Z"
        />
        <path
          fill={cream}
          d="M484 303Q473 325 480 344L488 330 489 335 498 309Z"
        />
        <path
          fill="none"
          stroke="#e5c891"
          strokeWidth="1.3"
          d="M527 349q-21 3-20 28M491 345L492 376"
        />
        <path fill={cream} d="M478 376Q468 376 468 385H492V376Z" />
        <path fill={cream} d="M494 385Q494 377 506 377H510L512 385Z" />
        <CatCollar
          band="M482 292Q500 307 515 300l2 11q-18 7-39-10Z"
          x={484}
          y={310}
        />
        <g transform="rotate(20 499 302)">
          <Head collar={false} />
        </g>
      </g>
    </>
  );
}

function Flower() {
  return (
    <>
      <Butterfly />
      <LookingUp />
      <Books />
    </>
  );
}

function Star() {
  return (
    <>
      <path
        stroke={gold}
        fill="none"
        strokeWidth="1.6"
        strokeDasharray="1 6"
        d="M31 55Q65 4 155 21"
      />
      <g className={styles.starlight}>
        <Spark x={30} y={48} size={1.65} />
        <Spark x={154} y={21} size={0.9} />
      </g>
      <Spark x={128} y={12} size={0.45} />
      <Spark x={56} y={23} size={0.58} />
      <LookingUp reaching />
      <Books />
    </>
  );
}

function Moon() {
  return (
    <>
      <path fill={gold} d="M103 10a34 34 0 1 0 30 46Q92 53 103 10" />
      <g className={styles.starlight}>
        <Spark x={122} y={29} />
        <Spark x={42} y={70} size={0.76} />
        <Spark x={157} y={64} size={0.57} />
      </g>
      <path
        fill={ink}
        stroke={rim}
        strokeWidth="1.7"
        d="M54 155Q60 94 119 94C153 94 173 117 173 138Q173 170 132 170H47Z"
      />
      <path
        fill="none"
        stroke={rim}
        strokeWidth="1.25"
        d="M113 141q1-22 25-19"
      />
      <path
        fill={ink}
        stroke={rim}
        strokeWidth="1.4"
        d="M69 152Q60 155 50 155 32 155 32 167Q32 170 38 170H88"
      />
      <path
        fill={cream}
        d="M50 155Q32 155 32 167Q32 170 38 170H54Q55 163 50 155Z"
      />
      <path stroke="#bd9b65" fill="none" d="M37 169q-1-4 2-6m4 6q-1-4 2-6" />
      <path
        fill={ink}
        stroke={rim}
        strokeWidth="1.5"
        d="M173 138Q173 170 132 170H87C74 170 74 154 87 154H129Q153 154 156 141"
      />
      <path
        fill={cream}
        d="M99 170H87C74 170 74 154 87 154H102Q98 161 99 170Z"
      />
      <CatCollar
        band="M76 106Q92 127 63 149L71 155Q101 135 88 100Z"
        x={78}
        y={154}
      />
      <g transform="translate(57 132) rotate(-31) translate(-493 -282)">
        <Head asleep collar={false} />
      </g>
      <Books />
    </>
  );
}

function Forest() {
  return (
    <>
      <g transform="translate(30 32)" fill="#d8b461">
        <path fill="none" stroke={gold} strokeWidth="2" d="M0 19Q46-3 88 22" />
        <path d="M13 14Q15-2 35-5 31 9 13 14M22 11Q4 16 7 36 24 32 22 11M41 9Q46 20 27 30 27 17 41 9M55 11Q71 13 75 32 60 30 55 11M66 12Q83 0 96 10 82 18 66 12" />
      </g>
      <Tail d="M148 111C185 91 149 50 173 44 186 41 192 53 185 62" />
      <path
        fill={ink}
        stroke={rim}
        strokeWidth="1.7"
        d="M57 120L86 108C99 122 116 91 141 91 176 91 179 132 159 155L154 170H107Q102 167 111 160Q108 154 110 147Q86 155 62 156Q55 149 57 120Z"
      />
      <path
        fill={cream}
        d="M58 128L81 123Q79 136 70 145L70 140 61 151Q58 146 58 128Z"
      />
      <path
        fill="none"
        stroke={rim}
        strokeWidth="1.4"
        d="M110 147Q107 136 113 127Q121 115 135 116"
      />
      <path fill={cream} d="M103 170Q103 160 117 160H121L123 170Z" />
      <CatCollar
        band="M56 121Q77 124 85 107L94 112Q83 134 56 135Z"
        x={64}
        y={139}
      />
      <g transform="translate(59 105) rotate(-16) translate(-493 -282)">
        <Head collar={false} />
      </g>
      <path
        fill={ink}
        stroke={rim}
        strokeWidth="1.6"
        d="M94 128Q86 148 54 153C42 154 36 159 37 167Q38 170 43 170H61Q89 169 102 149"
      />
      <path
        fill={cream}
        d="M54 153C42 154 36 159 37 167Q38 170 43 170H58Q59 160 54 153Z"
      />
      <path
        stroke="#bd9b65"
        fill="none"
        d="M42 169Q41 165 44 163M48 170Q47 166 50 164"
      />
      <Books wide />
      <g
        transform="translate(21 158) rotate(-35)"
        stroke={gold}
        strokeWidth="1.6"
      >
        <path fill="#ce7041" d="M-10-1Q-11 10 0 16 11 10 10-1Z" />
        <path fill="#824729" d="M-12 0Q-11-14 0-11 12-12 12 0ZM0-11q0-5 5-7" />
      </g>
    </>
  );
}

// The collar stays level under the jaw when the head tilts.
function Peeking({
  tilt,
  smiling = false,
}: {
  tilt: number;
  smiling?: boolean;
}) {
  return (
    <>
      <path
        fill={ink}
        stroke={rim}
        strokeWidth="1.65"
        d={
          smiling
            ? "M-32 99Q-32 118-34 129H34Q32 118 32 99"
            : "M-39 107Q-39 82-23 67L-18 53H18L23 67Q39 82 39 107Z"
        }
      />
      {smiling && (
        <path
          fill={ink}
          d="M-32 100L-37 86L-22 67L-19 56H19L22 67L37 86L32 100Z"
        />
      )}
      <FrontBib />
      <FrontCollar />
      <g transform={`rotate(${tilt} 0 56)`}>
        <FrontPortrait smiling={smiling} />
      </g>
    </>
  );
}

function Toes() {
  return (
    <g stroke="#b99963" strokeWidth="1.2">
      <path
        fill={cream}
        d="M-9-5Q-8-11 0-11 8-11 9-5C12 3 9 6 0 6S-12 3-9-5Z"
      />
      <path d="M-3 5V1M3 5V1" />
    </g>
  );
}

function Ship() {
  return (
    <>
      <path
        fill="none"
        stroke={gold}
        strokeWidth="2.6"
        d="M122 28q10-4 16 6 3-10 14-12M157 52q8-3 12 4 3-8 12-9"
      />
      <path stroke={gold} strokeWidth="3" d="M79 16V155" />
      <path
        fill="#cf6947"
        stroke={gold}
        strokeWidth="1.5"
        d="M78 16 43 27 78 35Z"
      />
      <path fill="#ffe6b0" d="M73 43Q59 89 10 130Q42 124 73 130Z" />
      <path
        stroke="#c7884d"
        fill="none"
        strokeWidth="2"
        d="M67 71V121Q46 118 34 120"
      />
      <Tail d="M145 145C183 145 158 100 177 97Q189 95 186 111" />
      <g transform="translate(122 53)">
        <Peeking tilt={-10} />
      </g>
      <path
        fill="#974331"
        stroke={gold}
        strokeWidth="2"
        d="M14 139H184L162 175H51Z"
      />
      <path stroke={gold} strokeWidth="3" d="M23 147H179" />
      {[65, 98, 131].map((x) => (
        <circle
          key={x}
          cx={x}
          cy="160"
          r="5"
          stroke={gold}
          strokeWidth="2"
          fill={ink}
        />
      ))}
      <g transform="translate(102 140)">
        <Toes />
      </g>
      <g transform="translate(142 140)">
        <Toes />
      </g>
      <path
        stroke="#9dd2c2"
        strokeWidth="3.5"
        fill="#28645f"
        d="M8 185q18 0 23-11 17 17 35 0 17 17 35 0 17 17 35 0 17 17 35 0 6 11 21 11"
      />
      <path
        stroke="#9dd2c2"
        strokeWidth="2"
        fill="none"
        d="M31 194q17 10 35 0m70 0q17 10 35 0"
      />
    </>
  );
}

function Lantern() {
  return (
    <>
      <g
        transform="translate(26 135) scale(.76)"
        stroke={gold}
        strokeWidth="2.4"
      >
        <circle cy="-26" r="8" fill="none" />
        <path fill="#9f5032" d="M-20-9-6-21H6L20-9 15 32 21 46H-21L-15 32Z" />
        <path fill="#ffe394" d="M-19-9H19L14 32H-14Z" />
        <path
          className={styles.starlight}
          fill="#ce662f"
          stroke="none"
          d="M0 0Q2 9 8 12 2 15 0 24Q-2 15-8 12-2 9 0 0Z"
        />
        <path d="M-24-17-28-22M-2-43V-53M21-28 26-36M-24 9H-29" />
      </g>
      <Tail d="M140 152C192 155 149 66 179 66Q192 66 184 82" />
      <g transform="translate(116 27)">
        <Peeking tilt={7} />
      </g>
      <path
        fill="#843b25"
        stroke={gold}
        strokeWidth="2"
        d="M58 121Q93 119 116 134 139 119 174 121V161L116 170 58 161Z"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(116 0) scale(${side} 1)`}>
          <path fill="#ffebbd" d="M0 135Q20 116 53 114V121Q23 121 0 135Z" />
          <path fill="none" stroke={gold} d="M5 137Q21 127 52 127V157L5 165Z" />
          <Spark x={29} y={146} size={0.68} />
          <g transform="translate(29 124) rotate(7)">
            <Toes />
          </g>
        </g>
      ))}
      <Books wide />
    </>
  );
}

function Heart() {
  return (
    <>
      <Tail d="M124 159Q166 168 164 128C162 96 194 98 185 119" />
      <g transform="translate(100 25) scale(1.12)">
        <Peeking tilt={-8} smiling />
      </g>
      <path
        fill="#c5533e"
        stroke={gold}
        strokeWidth="2"
        d="M100 170C81 158 60 145 64 126 68 110 86 108 100 123 114 108 132 110 136 126 140 145 119 158 100 170Z"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(100 0) scale(${side} 1)`}>
          <path
            fill={ink}
            stroke={rim}
            strokeWidth="1.6"
            d="M25 99C45 108 53 131 41 141Q34 147 22 149C11 151 9 136 19 133Q32 130 36 123"
          />
          <path
            fill={cream}
            d="M33 146Q28 148 22 149C11 151 9 136 19 133Q23 132 26 131Q32 136 33 146Z"
          />
          <path
            stroke="#bd9b65"
            fill="none"
            strokeWidth="1.1"
            d="M14 139L19 138M15 145L21 143"
          />
        </g>
      ))}
      <Spark x={100} y={142} size={0.9} />
      <g className={styles.starlight}>
        <Spark x={41} y={64} size={0.94} />
        <Spark x={160} y={42} size={0.7} />
      </g>
      <Books />
    </>
  );
}

const scenes = {
  moon: Moon,
  ship: Ship,
  flower: Flower,
  lantern: Lantern,
  forest: Forest,
  star: Star,
  heart: Heart,
} satisfies Record<ListMotif, () => React.JSX.Element>;

export function ListCat({ motif }: { motif: ListMotif }) {
  const Scene = scenes[motif];
  return (
    <svg
      className={styles.cat}
      viewBox="0 0 200 206"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <Scene />
    </svg>
  );
}
