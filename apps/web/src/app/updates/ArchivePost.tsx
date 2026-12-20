import type { CSSProperties, ReactElement } from "react";
import { RiArrowDownLine } from "react-icons/ri";
import {
  FrontBib,
  FrontCollar,
  FrontPortrait,
} from "@/components/ui/BookshopCat";
import styles from "./updates.module.css";

function FirstSunrise() {
  return (
    <>
      <circle cx="66" cy="25" r="16" fill="#ffac63" />
      <path fill="#ffe1a1" d="M4 24h27v2H4Zm64 9h28v2H68Zm9-5h13v2H77Z" />
      <path fill="#7198a9" d="M0 51Q24 37 36 17h12q14 20 44 34Z" />
      <path fill="#395a77" d="m43 17 5 0q14 20 44 34H33Z" />
      <path
        fill="#fff4d7"
        d="M24 33q7-8 12-16h12q5 8 15 16l-13-5 2 7-10-9-7 10 1-8Z"
      />
      <path fill="#132e45" d="M0 42q15-3 37 7 29-8 59-7v20H0Z" />
      <path stroke="#e8b979" strokeWidth="2" d="M6 54h25m12 3h24m-9-6h30" />
    </>
  );
}

function SnowyWindow() {
  return (
    <>
      <g fill="#fff0ce">
        <circle cx="19" cy="23" r="2.4" />
        <circle cx="8" cy="45" r="1.6" />
        <circle cx="84" cy="40" r="2.3" />
        <circle cx="90" cy="23" r="1.4" />
      </g>
      <g
        transform="translate(48 3) scale(.67)"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          fill="#102829"
          stroke="#e6cf9f"
          strokeWidth="1.5"
          d="M-37 86Q-34 73-23 65l4-13h38l4 13q11 8 14 21Z"
        />
        <FrontBib />
        <FrontCollar />
        <g transform="rotate(8 0 54)">
          <FrontPortrait />
        </g>
      </g>
      <path fill="#deb573" d="M0 58h96v4H0Z" />
      <path fill="#fff1cd" d="M0 54q10-5 22 1v4H0Zm74 1q13-7 22-5v9H74Z" />
      <path
        fill="#f5e6bf"
        stroke="#c59c61"
        d="M23 58a7 6 0 0 1 14 0ZM59 58a7 6 0 0 1 14 0Z"
      />
    </>
  );
}

function BlossomBook() {
  return (
    <>
      <path
        fill="#db9961"
        d="M5 34q25-4 43 6 18-10 43-6v23q-23-5-43 5-20-10-43-5Z"
      />
      <path
        fill="#fff0cf"
        d="M10 29q21-2 38 8 17-10 38-8v22q-21-2-38 7-17-9-38-7Z"
      />
      <path
        stroke="#b87848"
        strokeWidth="1.7"
        fill="none"
        d="M48 38v19M16 44q12 0 25 5m14 0q13-5 25-5"
      />
      <g transform="translate(51 18)" fill="#ffc7c4">
        {[0, 72, 144, 216, 288].map((angle) => (
          <path
            key={angle}
            transform={`rotate(${angle})`}
            d="M0 1C-4-2-9-13-2-14l2 3 2-3C9-13 4-2 0 1Z"
          />
        ))}
        <circle r="3.8" fill="#bd583d" />
        <path d="M-31-3q10-2 11 8-9 0-11-8Zm50 7q3-9 11-6-4 8-11 6Z" />
      </g>
    </>
  );
}

function SpringExpress() {
  return (
    <>
      <path fill="#8cba8b" d="M0 24q23-19 51 5 24-13 45-11v44H0Z" />
      <path
        fill="#f8bec0"
        d="M0 22q6-8 13-3 8-6 14 3 10 5 4 14H0Zm96 11q-8-7-13 2-12 0-12 12h25Z"
      />
      <path
        fill="#15383a"
        d="M0 40h96v22h-6v-4a10 10 0 0 0-20 0v4h-4v-4a10 10 0 0 0-20 0v4h-4v-4a10 10 0 0 0-20 0v4H0Z"
      />
      <path
        fill="#bf4230"
        stroke="#632f2a"
        strokeWidth="1.5"
        d="M9 24h36v13H9Zm40 0h26l9 9v4H49Z"
      />
      <path
        stroke="#ffe2a0"
        strokeWidth="5"
        strokeDasharray="6 4"
        d="M14 30h26m13 0h26"
      />
      <path
        stroke="#142c32"
        strokeWidth="4"
        d="M13 38h5m18 0h5m12 0h5m16 0h5"
      />
      <path stroke="#ffd895" d="M0 41h96" />
      <path fill="#ffdad1" d="M0 43q8-8 14 0 10 2 5 11 6 4 1 8H0Z" />
    </>
  );
}

function CarpStreamers() {
  return (
    <>
      <path fill="#86ac7b" d="M0 51q28-10 51 4 17-13 45-9v16H0Z" />
      <path
        stroke="#efc575"
        strokeWidth="2.5"
        d="M19 10v52m0-43 8 1m-8 18 8 1"
      />
      <circle cx="19" cy="8" r="4" fill="#ffda82" />
      {["#a9e0df", "#ff9771"].map((color, i) => (
        <g
          key={color}
          transform={`translate(26 ${20 + i * 19}) rotate(-5) scale(${1 - i * 0.2})`}
        >
          <path fill={color} d="M0-8q22-3 45 4l20-4-6 8 6 8-20-4Q22 11 0 8Z" />
          <circle cx="8" r="4.8" fill="#fff1ce" />
          <circle cx="7" r="2.7" fill="#142c37" />
          <path
            stroke="#285469"
            fill="none"
            strokeWidth="2"
            d="M16-8q6 8 0 16m8-12q6 4 0 8m8-8q6 4 0 8m8-7q5 3 0 6"
          />
        </g>
      ))}
    </>
  );
}

function RainyDay() {
  return (
    <>
      <path
        stroke="#9dd5df"
        strokeWidth="2"
        d="M6 26l-4 9M25 6l-4 9m33-8-4 9m23-4-4 9m22-1-4 9M53 40l-4 9"
      />
      <path
        stroke="#ffe1ac"
        fill="none"
        strokeWidth="3"
        d="M35 11v39a6 6 0 0 1-12 0"
      />
      <path
        fill="#ed775a"
        d="M4 37a32 24 0 0 1 62 0q-10-6-20 0-11-6-22 0-10-6-20 0Z"
      />
      <path fill="#ffbf7b" d="M24 37q1-18 11-19 10 1 11 19-11-6-22 0Z" />
      <path
        fill="#76af8e"
        d="M80 62q-20 1-25-14 19-2 25 14Zm-3 0q4-19 19-16-3 15-19 16Z"
      />
      {[
        [74, 40],
        [84, 37],
        [82, 48],
        [71, 51],
      ].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path
            fill={i % 2 ? "#afa6e0" : "#eccef2"}
            d="M0-2Q-8-11-6 0-10 8 0 6 9 9 6 0 9-10 0-2Z"
          />
          <circle r="1.8" fill="#ffea91" />
        </g>
      ))}
    </>
  );
}

function StarFestival() {
  return (
    <>
      <path fill="#807cb7" d="M0 50Q45 38 68 0h17Q58 54 0 61Z" />
      <path
        stroke="#ffdd90"
        strokeWidth="1.8"
        strokeDasharray="2 5"
        fill="none"
        d="M0 56Q60 39 75 0"
      />
      <path
        fill="#ffdf83"
        d="m25 11 3 7 8 1-6 6 1 8-6-4-7 4 2-8-6-6 8-1ZM40 39l2 6 7 1-5 5 1 6-5-3-6 3 1-6-5-5 7-1Z"
      />
      <path
        stroke="#8bb893"
        strokeWidth="2.5"
        fill="none"
        d="M95 58Q82 19 53 13M82 34q-10-9-23-9"
      />
      <path
        fill="#89c59f"
        d="M76 26Q74 7 53 6Zm-5 4Q56 14 43 29Zm14 9Q95 29 91 15ZM86 41Q70 38 68 56Z"
      />
      <path stroke="#ffdb90" d="M61 24v8M82 37v8" />
      <path fill="#fa8a65" d="m57 30 8 3-7 20-8-3Z" />
      <path fill="#fff1c6" d="m78 44 8-1 2 17-8 1Z" />
    </>
  );
}

function LibraryLamp() {
  return (
    <>
      <path fill="#ffe2a0" opacity=".24" d="M41 26h30l22 32H14Z" />
      <path fill="#ffe099" d="M59 6h4v48h-4ZM44 57q2-8 17-8t17 8Z" />
      <path fill="#f4b360" d="M40 29q0-18 21-18t21 18Z" />
      <path fill="#ffe3a1" d="M51 29q0-15 10-18 10 3 10 18Z" />
      <path stroke="#ffd790" strokeWidth="1.6" d="M75 29v10" />
      <circle cx="75" cy="39" r="2.7" fill="#ffdf80" />
      <path fill="#fff0c7" d="M10 47h36v9H10Zm3-12h36v9H13Z" />
      <path
        stroke="#ce5944"
        strokeWidth="3"
        fill="none"
        d="M47 57H12a5 5 0 0 1 0-10h35"
      />
      <path
        stroke="#529b89"
        strokeWidth="3"
        fill="none"
        d="M50 45H15a5 5 0 0 1 0-10h35"
      />
      <path fill="#a84a32" d="M33 39h6v14l-3-3-3 3Z" />
      <path fill="#cb9059" d="M0 58h96v4H0Z" />
    </>
  );
}

function Snow() {
  return (
    <>
      <path fill="#f6c878" d="M26 6a11 11 0 1 0 10 15Q21 23 26 6Z" />
      <path fill="#72a99e" d="m0 40 29-12 18 10 23-13 26 13v24H0Z" />
      <path fill="#efb365" d="m30 42 15-14 16 14v16H30Z" />
      <path
        fill="#773928"
        d="M54 28h5v10h-5Zm-30 15 21-19 22 19h-6L45 30 30 43Z"
      />
      <path fill="#fff3d1" d="M23 41 45 21l23 20h-6L45 27 29 41Z" />
      <path fill="#793c2b" d="M36 45h6v6h-6zm12 0h7v12h-7Z" />
      <path
        fill="#092c2b"
        d="m16 26 8 16-4-1 9 15H3l8-15-4 1ZM78 13l10 22-5-1 11 22H62l10-22-5 1Z"
      />
      <path fill="#fff4d7" d="M0 51q27 6 46 4t50-5v12H0Z" />
    </>
  );
}

function AutumnTrees() {
  return (
    <>
      <circle cx="65" cy="20" r="11" fill="#ffdf94" />
      <path fill="#ffc678" opacity=".4" d="M0 33q19-7 41 5t55-5v29H0Z" />
      {[
        [20, 37, 14],
        [41, 26, 17],
        [77, 41, 11],
      ].map(([x, y, r], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r={r} fill={i === 1 ? "#e56d3e" : "#e8ac53"} />
          <path
            fill="none"
            stroke="#48252b"
            strokeWidth="2.4"
            d="M0 30V-8m-7 4 7 7 7-9"
          />
        </g>
      ))}
      <path fill="#291e2a" d="M0 55q20-9 50-3t46-4v14H0Z" />
      <path
        fill="#ffe3a2"
        d="M50 53q10 1 18-7-4 10-18 7ZM16 17q6-6 10-5-3 6-10 5Z"
      />
    </>
  );
}

function Sailing() {
  return (
    <>
      <circle cx="25" cy="20" r="11" fill="#ffe2a0" />
      <path fill="#77b7b4" d="M0 43q18 6 42 0t54 0v19H0Z" />
      <path fill="#fff3d2" d="M49 8v31H27Zm4 9 18 22H53Z" />
      <path fill="#142e39" d="M26 42h48L62 52H36Z" />
      <path stroke="#fff3d2" strokeWidth="2" d="M9 49h11m28 7h16m11-8h12" />
    </>
  );
}

function Harvest() {
  return (
    <>
      <circle cx="55" cy="27" r="20" fill="#ffda87" />
      <path fill="#85728a" d="m0 31 28 8 23-5 21 7 24-11v32H0Z" />
      <path fill="#142b40" d="M0 47q27-9 48 0t48-7v22H0Z" />
      <g fill="none" stroke="#ffd792" strokeWidth="1.6">
        <path d="M9 62Q10 40 23 31M22 62Q19 49 10 43M68 62Q70 41 82 36M76 62Q79 54 87 51" />
      </g>
      <path
        fill="#ffd792"
        d="M19 35q1-14 13-16-2 10-13 16ZM14 47Q4 45 3 37q8 0 11 10ZM76 41q1-12 15-14-4 10-15 14ZM82 55q1-8 12-9-3 7-12 9Z"
      />
    </>
  );
}

const stamps: Record<
  number,
  { ink: string; Art: () => ReactElement; motif: string }
> = {
  1: { ink: "#6d3538", Art: FirstSunrise, motif: "富士山と初日の出" },
  2: { ink: "#375271", Art: SnowyWindow, motif: "雪の窓辺の看板猫" },
  3: { ink: "#743953", Art: BlossomBook, motif: "本に舞い降りる桜" },
  4: { ink: "#285743", Art: SpringExpress, motif: "桜の鉄橋を渡る列車" },
  5: { ink: "#125461", Art: CarpStreamers, motif: "風に泳ぐこいのぼり" },
  6: { ink: "#384771", Art: RainyDay, motif: "雨傘と紫陽花" },
  7: { ink: "#392e63", Art: StarFestival, motif: "天の川と七夕の短冊" },
  8: { ink: "#165466", Art: Sailing, motif: "夏の海の帆船" },
  9: { ink: "#54384c", Art: LibraryLamp, motif: "読書灯と積読本" },
  10: { ink: "#293d61", Art: Harvest, motif: "すすきと満月" },
  11: { ink: "#793a30", Art: AutumnTrees, motif: "夕暮れの紅葉" },
  12: { ink: "#104b43", Art: Snow, motif: "雪の家と三日月" },
};

export function monthInk(month: string) {
  return { "--ink": stamps[Number(month.slice(-2))].ink } as CSSProperties;
}

export function MonthStamp({ month }: { month: string }) {
  const [year, number] = month.split(".").map(Number);
  const { Art, motif } = stamps[number];
  return (
    <a
      className={styles.stamp}
      href={`#month-${month}`}
      style={monthInk(month)}
      aria-label={`${year}年${number}月（${motif}の切手）`}
    >
      <span>
        <svg viewBox="0 0 96 62" aria-hidden="true">
          <path fill="#ffe9a5" d="M10 4q1 5 4 6-3 1-4 6-1-5-4-6 3-1 4-6Z" />
          <path
            fill="#ffe9a5"
            d="M82 5l3 4-3 4-3-4Z"
            transform={number === 5 ? "translate(-15 -2)" : undefined}
          />
          <circle cx={number === 2 ? 63 : 37} cy="5" r="1.4" fill="#ffdb89" />
          <Art />
        </svg>
        <span className={styles.denomination}>
          <span>{year}年</span>
          <span>
            <b>{number}</b>月
          </span>
        </span>
        <RiArrowDownLine aria-hidden="true" />
      </span>
    </a>
  );
}

export function LetterBundle() {
  return (
    <svg viewBox="0 0 102 82" aria-hidden="true" fill="none">
      <path
        fill="#bf883d"
        d="M10 12q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8Zm79 37 3 5-3 5-3-5Z"
      />
      <g stroke="#103b34" strokeWidth="2" strokeLinejoin="round">
        <path fill="#699386" d="m14 29 59-15 12 46-59 15Z" />
        <path fill="#ffeaaf" d="m24 18 62 4-3 45-62-4Z" />
        <path fill="#fff9e4" d="m11 36 63-10 6 40-63 10Z" />
        <path stroke="#ab864e" d="m18 74 24-22 36 12M12 37l36 17 25-27" />
        <path stroke="#b4472e" strokeWidth="4" d="m42 30 7 41m-35-15 63-10" />
        <path
          stroke="#b4472e"
          strokeWidth="2.8"
          d="M45 51C18 54 24 34 45 51c14-25 24-4 0 0Zm0 0q-8 15-16 12m16-12q9 9 16 7"
        />
      </g>
      <path fill="#b8652c" d="M86 4q1 8 8 10-7 1-8 10-1-9-8-10 7-2 8-10Z" />
    </svg>
  );
}
