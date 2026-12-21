import { CatCollar, FrontBib, FrontPortrait, Tail } from "./BookshopCat";
import styles from "./Recovery.module.css";

export function Lantern() {
  return (
    <svg
      width="80"
      height="96"
      viewBox="0 0 80 96"
      aria-hidden="true"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g stroke="#bd8744" strokeWidth="2.5">
        <circle cx="40" cy="15" r="10" fill="none" />
        <path fill="#153e38" d="M16 35 35 17h10l19 18-5 43 5 9H16l5-9Z" />
        <path className={styles.light} fill="#ffdc82" d="M21 37h38l-5 39H26Z" />
        <path d="M40 37v39M15 35h50M19 79h42M31 17h18" />
      </g>
      <path fill="#b45632" d="M29 28h22l-6-7H35Z" />
      <path fill="#fff7ce" d="M43 54q1 8 6 10-5 2-6 10-1-8-6-10 5-2 6-10" />
    </svg>
  );
}

function StationKeeper() {
  return (
    <g transform="translate(450 111) scale(1.36)">
      <Tail d="M36 87C84 98 51 34 74 34Q85 34 82 47" />
      <path
        fill="#102829"
        stroke="#e6cf9f"
        strokeWidth="1.6"
        d="M-44 95Q-43 79-22 65l4-14h36l4 14q21 14 22 30Z"
      />
      <FrontBib />
      <CatCollar band="M-20 56Q0 62 20 52l3 12q-20 12-46 4Z" x={-2} y={76} />
      <g className={styles.face}>
        <FrontPortrait smiling />
      </g>
    </g>
  );
}

function WaitingRoom() {
  return (
    <>
      <g stroke="#e9bf7b" strokeWidth="2.4">
        <path fill="#305548" d="M300 91h300v149H300Z" />
        <path fill="#173c36" d="M311 92h278v148H311Z" />
        <path
          fill="#467068"
          stroke="none"
          d="M318 236q37-41 84-18 52 23 110-5 36-17 70 4v23H318Z"
        />
        <path fill="#873e29" d="M271 95 450 26l179 69v9H271Z" />
        <path fill="#123832" d="M286 93 450 32l164 61Z" />
        <path fill="none" d="M313 156q14-46 63-51m211 51q-14-46-63-51" />
        <path d="M358 105v18" />
        <circle cx="450" cy="68" r="32" fill="#153935" />
        <circle cx="450" cy="68" r="26" fill="#ffedc0" />
      </g>
      <path
        fill="none"
        stroke="#97502d"
        strokeWidth="2.8"
        d="M450 46v4m0 36v4m-22-22h4m36 0h4"
      />
      <path
        fill="none"
        stroke="#173832"
        strokeWidth="3.5"
        d="M439 61l11 7 11-13"
      />
      <circle fill="#b65330" cx="450" cy="68" r="3" />
      <g transform="translate(325 118) scale(.82)">
        <Lantern />
      </g>
      <g stroke="#edc584" strokeWidth="2" fill="#fff2ce">
        <path d="M394 222h-57a7 7 0 0 1 0-14h57Z" />
        <path d="M325 237v-14h65a7 7 0 0 1 0 14Z" />
        <path
          stroke="#a35035"
          strokeWidth="3"
          d="M395 221h-57a6 6 0 0 1 0-12h57"
        />
        <path
          stroke="#36665a"
          strokeWidth="3"
          d="M324 236h65a6 6 0 0 0 0-12h-65"
        />
      </g>
      <StationKeeper />
      <path
        fill="#9d4b30"
        stroke="#edc584"
        strokeWidth="2"
        d="M282 239h336v14H282Z"
      />
      <path fill="#0b2f2c" d="M300 254h300v22H300Z" />
      <path stroke="#cfaa6c" strokeWidth="2" d="M297 275h306M282 281h336" />
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={`translate(${450 + side * 32} 238)`}
          stroke="#b28a52"
          strokeWidth="1.8"
        >
          <path fill="#f5e6bf" d="M-17 0c0-24 34-24 34 0q0 8-17 8t-17-8Z" />
          <path d="M-5 7V0M5 7V0" />
        </g>
      ))}
      <path fill="#ffda89" d="M450 256l5 8-5 8-5-8Z" />
    </>
  );
}

export default function StationScene() {
  return (
    <svg
      className={styles.night}
      viewBox="0 0 900 310"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        fill="#426b63"
        d="M0 130q98-23 185 33t207 23q160-62 272-35t236-49v208H0Z"
      />
      <path
        fill="#21504a"
        d="M0 166q97-12 177 35t212-2q163 58 321-14t190-24v149H0Z"
      />
      <path
        fill="#092e2c"
        d="M0 222q120-43 213 7t193 15q104-35 160-8 68 26 170-11t164-30v115H0Z"
      />
      <g fill="#ffda8c">
        <path d="M201 47a31 31 0 1 0 32 40q-41 5-32-40" />
        <path
          className={styles.shootingStar}
          d="M732 33q-49 38-111 44 58-14 111-44"
        />
        {[
          [78, 72, 1],
          [116, 128, 0.58],
          [255, 51, 0.54],
          [274, 153, 0.65],
          [631, 128, 0.65],
          [702, 91, 1],
          [799, 52, 0.55],
        ].map(([x, y, k]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${k})`}
            d="M0-16Q2-2 12 0 2 2 0 16-2 2-12 0-2-2 0-16"
          />
        ))}
        <path
          d="M119 44h2m133 68h2m74-70h2m258 3h2m62 63h2m144 19h2m49-48h2"
          stroke="#ffe4ab"
          strokeWidth="4"
        />
      </g>
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={`translate(450 0) scale(${side} 1)`}
          fill="#092e2c"
        >
          <path d="M333 226l25-44h-13l20-36h-10l19-38 19 38h-10l20 36h-13l25 44Z" />
          <path d="M168 264l22-41h-11l17-32h-8l16-34 17 34h-9l17 32h-11l22 41Z" />
          <path d="M245 246l18-32h-8l14-25h-6l12-25 12 25h-6l14 25h-8l18 32Z" />
          <path
            d="M185 278h78m10 0h10m-62 9h96m-50-18h103"
            stroke="#5b8170"
            strokeWidth="2"
          />
          <path d="M182 278h35m45 9h20" stroke="#dbb778" strokeWidth="2" />
        </g>
      ))}
      <WaitingRoom />
    </svg>
  );
}
