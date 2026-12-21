import type { FilterStatus } from "@/types/book";
import BookshopCat, { Head, Tail } from "./BookshopCat";

const gold = "#f6d590";
const pine = "#082f2c";

function Fir({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M-2 0v-8l-19 3 13-18-9 2 12-18-7 2L0-62l12 25-7-2 12 18-9-2L21-5 2-8v8Z"
    />
  );
}

function NightTrain() {
  return (
    <svg className="shelf-lake" viewBox="0 0 350 222" fill={gold}>
      {/* The moon, far shore and its broken reflection */}
      <path d="M133 18a26 26 0 1 0 24 35q-29 4-24-35Z" fill="#ffe1a1" />
      <path d="M59 54q9-1 10-15 1 14 10 15-9 1-10 14-1-13-10-14m137-12 4-9 3 9 6 2-6 3-3 9-4-9-6-3Z" />
      <path
        d="M0 95Q50 56 104 90Q147 111 199 83Q232 67 277 118L334 147H0Z"
        fill="#41685b"
      />
      <path
        d="M118 112Q173 100 204 83Q240 67 278 119"
        fill="none"
        stroke="#c9b77c"
      />
      <path d="M0 85Q47 62 133 111T294 127L341 150H0Z" fill="#224e46" />
      <path
        fill="#396256"
        d="M0 148H350l-48 5-67 2 47 3-79 2 66 6-55 2-97 24L0 176Z"
      />
      <path
        d="M34 148h278M128 155h28m-60 3h32m-15 6h38m-22 6h-24m14 6h21m-20 6h9m55-28h31m-22 9h42m-78 12h41M64 165h26"
        stroke="#dfc689"
        strokeWidth="1.6"
      />
      {/* Spandrels and rails */}
      <g fill="#0a2626">
        <path d="M0 109h237l45 11H0Z" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            transform={`translate(${30 + 43 * i} 118)`}
            d="M-4 30V0h47v30h-5v-5a17 17 0 0 0-34 0v5Z"
          />
        ))}
      </g>
      <path d="M24 111H245m-221 7h244" stroke="#dda966" strokeWidth="2" />
      {/* A miniature locomotive with lit carriage windows */}
      <g fill="#0b2524">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${26 + i * 39} 91)`}>
            <path d="M0 1Q18-2 36 1v16H0Z" />
            <path
              stroke={gold}
              strokeWidth="7"
              strokeDasharray="4 3"
              d="M2 8H35"
            />
          </g>
        ))}
        <path d="M143 90h25v5h17v-6h-3v-5h14v5h-3v8h6l5 9h-61Z" />
        <path d="M151 94h10v7h-10zm45 5h5v4h-5Z" fill={gold} />
        <path d="M201 101l46-9v17Z" fill="#ffe7a4" opacity=".38" />
        {[153, 169, 185].map((cx) => (
          <circle
            key={cx}
            cx={cx}
            cy="105"
            r="5"
            stroke="#c09c62"
            strokeWidth="1.8"
          />
        ))}
      </g>
      <path
        className="shelf-steam"
        d="M190 81q-3-14-24-9-18 5-47 0 13 9 43 5 17-3 28 4"
        fill="#e8ddb7"
        opacity=".75"
      />
      <g fill="#173e36">
        <Fir x={256} y={138} size={0.76} />
        <Fir x={277} y={140} size={1.1} />
        <Fir x={300} y={142} size={0.6} />
        <path d="M209 150Q277 114 350 150Z" />
      </g>
      <g fill={pine}>
        <path d="M0 121Q66 140 118 204L0 218Z" />
        <Fir x={22} y={167} size={2} />
        <Fir x={54} y={174} size={1.21} />
        <Fir x={82} y={183} size={0.63} />
      </g>
      <path
        d="M34 169q40 6 85 37M62 185q15 2 33 12m75-19h21m-52 12h9"
        stroke="#c0aa72"
        fill="none"
      />
    </svg>
  );
}

function Lookout() {
  return (
    <svg
      className="shelf-lookout"
      viewBox="0 0 202 163"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Tail d="M147 103C182 102 160 45 183 46Q195 47 189 60" />
      <path
        fill="#102829"
        stroke="#e6cf9f"
        strokeWidth="1.6"
        d="M28 109Q28 83 43 60L75 49Q87 71 112 66C146 49 173 78 156 109Z"
      />
      <path fill="#f5e6bf" d="M40 70L67 69L51 106L48 98L40 108Q32 96 40 70" />
      <path d="M134 79Q109 71 107 102" fill="none" stroke="#c3ae82" />
      <path fill="#f5e6bf" d="M88 109q1-13 24-9l6 9Z" />
      <g transform="translate(46 46) rotate(18) translate(-493 -282)">
        <Head />
      </g>
      <path fill="#f5e6bf" d="M13 108Q14 99 29 99L36 108Z" />
      <path
        d="M11 109H167v16H11q-15-8 0-16"
        fill="#fae6ba"
        stroke="#bb643e"
        strokeWidth="4"
      />
      <path
        d="M18 127h159v16H18q-15-8 0-16"
        fill="#f3d694"
        stroke="#578270"
        strokeWidth="4"
      />
      <path stroke="#b69361" d="M13 117H161M20 135h148" />
      {/* A foreleg hanging over the book's fore edge. */}
      <path
        d="M79 87Q68 94 68 113v7q-6 14-16 3V111Q52 92 62 85"
        fill="#102829"
        stroke="#e6cf9f"
        strokeWidth="1.4"
      />
      <path fill="#f5e6bf" d="M52 115q8-3 16 0v5q-4 15-16 3Z" />
      <path d="M57 127v-5m5 5v-4" stroke="#b99363" />
    </svg>
  );
}

function ShelfCat({ status }: { status: FilterStatus }) {
  switch (status) {
    case "ALL":
      return <Lookout />;
    case "WANT_TO_READ":
      return <BookshopCat pose="reach" />;
    case "READING":
      return <BookshopCat pose="reading" />;
    case "COMPLETED":
      return <BookshopCat pose="peek" />;
    case "ON_HOLD":
      return <BookshopCat pose="curled" />;
  }
}

export default function ShelfNight({
  status,
  empty,
}: {
  status: FilterStatus;
  empty: boolean;
}) {
  return (
    <div className="shelf-night" aria-hidden="true">
      <svg
        className="shelf-sky"
        viewBox="0 0 1080 220"
        preserveAspectRatio="none"
        fill={gold}
      >
        <path d="M0 157H1080V220H0Z" fill={pine} />
        <path
          d="M1079 59Q1034 21 936 118Q859 64 760 133L711 164H1080Z"
          fill="#396257"
        />
        <path
          d="M1080 114Q1021 69 962 102T852 120T719 166H1080Z"
          fill="#214b43"
        />
        <path d="M1080 141Q925 112 846 146T666 170L1080 191Z" fill={pine} />
        <path
          d="M733 146q65-49 126-37m-89 15 23-9m-61 49 51-5m-36 10h29"
          stroke="#a69865"
          strokeWidth="1.25"
          fill="none"
        />
        {[
          [49, 26],
          [85, 41],
          [171, 23],
          [237, 33],
          [253, 68],
          [311, 41],
          [321, 91],
          [382, 60],
          [428, 34],
          [657, 36],
          [707, 68],
          [746, 35],
          [782, 100],
          [864, 28],
          [939, 42],
          [995, 36],
          [1026, 66],
        ].map(([x, y], i) => (
          <circle key={x} cx={x} cy={y} r={i % 3 === 0 ? 2 : 1.35} />
        ))}
        <path d="M286 68l3-9 3 9 7 3-7 2-3 10-3-10-7-2Z" />
      </svg>
      <NightTrain />
      <div className="shelf-hill">
        <svg viewBox="0 0 350 222" fill={pine}>
          <Fir x={322} y={160} size={2.15} />
          <Fir x={286} y={164} size={1.32} />
          <Fir x={76} y={180} size={0.92} />
          <Fir x={54} y={182} size={0.55} />
          <path d="M0 200Q164 134 350 138V222H0Z" />
          <path
            d="M35 190q113-30 238-11m-11 7 51-7M81 187l-27 7"
            stroke="#b7985f"
            strokeWidth="1.5"
            fill="none"
          />
        </svg>
        {empty ? <BookshopCat pose="peek" /> : <ShelfCat status={status} />}
      </div>
      {status === "ALL" && (
        <svg className="shelf-charm" viewBox="0 0 34 96" fill={gold}>
          <path d="M17 0v72" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="17" cy="50" r="3.5" />
          <path d="M17 61Q20 76 32 78Q20 81 17 95Q14 81 2 78Q14 76 17 61Z" />
        </svg>
      )}
    </div>
  );
}
