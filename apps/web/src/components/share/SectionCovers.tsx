import { Courier } from "@/app/updates/NightPost";
import { bindings, scenes } from "@/app/reading-quiz/ReadingPlate";
import GenreArt from "@/components/blog/GenreArt";
import { genreColors } from "@/components/blog/JournalArt";
import GuideDesk from "@/components/guides/GuideDesk";
import {
  FrontPortrait,
  FrontBib,
  FrontCollar,
} from "@/components/ui/BookshopCat";
import { blogCategories } from "@/data/blogCategories";
import { guides } from "@/data/guides";
import { readingQuestions, readingTypes } from "@/lib/readingQuiz";
import { watchingCat } from "@/app/reading-quiz/WatchingCat";
import type { frontispiece } from "./Cover";

const gold = "#f2cc84";
function NightSky() {
  return (
    <g fill={gold}>
      <path d="M163 73a41 41 0 1 0 48 51q-56 0-48-51Z" />
      {[
        [88, 170, 1],
        [228, 80, 0.7],
        [362, 90, 1.2],
        [457, 161, 0.8],
        [301, 127, 0.6],
        [408, 128, 0.4],
        [245, 125, 0.9],
      ].map(([x, y, s]) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${s})`}
          d="M0-15Q2-2 12 0Q2 2 0 15Q-2 2-12 0Q-2-2 0-15"
        />
      ))}
    </g>
  );
}

function NightTrain() {
  return (
    <svg viewBox="0 0 548 500" strokeLinejoin="round">
      <NightSky />
      <path fill="#537886" d="M62 189l68-53 53 53Zm252 0 54-52 64 52Z" />
      <path fill="#102829" d="M36 188q10-14 48-14h380q38 0 48 14Z" />
      <path
        fill="#a14f38"
        stroke={gold}
        strokeWidth="3"
        d="M40 197h468v161H40Z"
      />
      <path fill="#eecc89" d="M30 189h488v12H30ZM32 345h484v10H32Z" />
      {[65, 216, 367].map((x) => (
        <rect
          key={x}
          fill="#112f3c"
          stroke={gold}
          strokeWidth="4"
          x={x}
          y="215"
          width="116"
          height="106"
          rx="20"
        />
      ))}
      {[123, 425].map((x, i) => (
        <g key={x} transform={`translate(${x} 256) scale(${i ? -1 : 1} 1)`}>
          <path
            fill="#e3ad61"
            d="M-57 42l28-24 17 19 31-28 38 37v6q0 12-14 12h-86q-14 0-14-12Z"
          />
          <path
            fill="#2b5554"
            d="M-55 47l34-10 44 11 32-7v10q0 12-14 12h-82q-14 0-14-12Z"
          />
          <path
            fill={gold}
            transform={i ? "translate(8 -9)" : "translate(-15 0)"}
            d="M0-12Q2-2 9 0Q2 2 0 12Q-2 2-9 0Q-2-2 0-12Z"
          />
        </g>
      ))}
      <path
        fill={gold}
        d="M41 331h466v3H41Zm152-114h3v100h-3Zm159 0h3v100h-3Z"
      />
      <g transform="translate(274 222) scale(1.025)" strokeLinecap="round">
        <path
          fill="#102829"
          stroke="#edc689"
          d="M-42 97q3-31 24-41h36q22 10 24 41Z"
        />
        <FrontBib />
        <FrontCollar />
        <g transform="rotate(-8 0 55)">
          <FrontPortrait smiling />
        </g>
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <path
              fill="#fff0cc"
              stroke="#a87a41"
              d="M15 96q0-12 12-12t12 12q0 6-12 6t-12-6Z"
            />
            <path stroke="#a87a41" d="M24 101v-5m6 5v-5" />
          </g>
        ))}
      </g>
      {[109, 139, 411, 441].map((x) => (
        <circle
          key={x}
          cx={x}
          cy="365"
          r="14"
          stroke={gold}
          strokeWidth="3"
          fill="#0e2731"
        />
      ))}
      <path
        stroke={gold}
        strokeWidth="4"
        strokeLinecap="round"
        d="M109 365h30m272 0h30"
      />
      <path fill="#0c2731" d="M67 385h414v16H67Z" />
      <path fill={gold} d="M22 381h504v6H22Zm42 15h420v2H64Z" />
      <path
        fill="#0c2731"
        d="M67 399h414v51h-15q-32-84-64 0h-16q-32-84-64 0h-16q-32-84-64 0h-16q-32-84-64 0h-16q-32-84-64 0H67Z"
      />
      <path stroke={gold} strokeWidth="2" d="M64 451h420" />
    </svg>
  );
}

function Quiz() {
  return (
    <svg viewBox="0 0 548 500">
      <NightSky />
      {(
        ["familiar-reader", "adventuring-reader", "notebook-reader"] as const
      ).map((slug, i) => (
        <g
          key={slug}
          transform={`translate(274 258) rotate(${(i - 1) * 18}) translate(${(i - 1) * 132 - 83} -100) scale(.85)`}
        >
          <rect
            width="194"
            height="254"
            rx="8"
            fill={bindings[slug]}
            stroke={gold}
            strokeWidth="4"
          />
          <rect
            x="10"
            y="10"
            width="174"
            height="234"
            rx="4"
            fill="none"
            stroke={gold}
          />
          <g transform="translate(-24 31) scale(.88)">{scenes[slug]}</g>
          <path
            fill={gold}
            d="M97 188l7 12-7 12-7-12ZM36 199h42v2H36Zm80 0h42v2h-42Z"
          />
        </g>
      ))}
      <path stroke={gold} strokeWidth="4" d="M49 433h450" />

      <g transform="translate(1 194) scale(1.15)">{watchingCat}</g>
    </svg>
  );
}

function Postage() {
  return (
    <svg viewBox="0 0 548 500">
      <g transform="rotate(-7 274 250)">
        <rect
          x="90"
          y="49"
          width="368"
          height="402"
          fill="#fbe6bb"
          stroke="#fbe6bb"
          strokeWidth="14"
          strokeDasharray="13 10"
        />
        <rect x="106" y="65" width="336" height="370" fill="#173849" />
        <g transform="translate(49 48) scale(.82)">
          <NightSky />
        </g>
        <g transform="translate(45 112) scale(1.3)">
          <Courier />
        </g>
        <path stroke={gold} strokeWidth="3" d="M126 422h296" />
      </g>
      <g stroke="#b95639" fill="none" strokeWidth="5">
        <circle cx="112" cy="362" r="54" />
        <circle cx="112" cy="362" r="44" />
        <path d="M82 357l30-23 30 23v25H82Zm0 0 30 14 30-14" />
      </g>
    </svg>
  );
}

export const covers = new Map<string, Parameters<typeof frontispiece>[0]>([
  [
    "blog",
    {
      color: "#203753",
      art: <NightTrain />,
      heading: ["つみほんブログ"],
      label: "読書と本棚の話",
      note: "本を選ぶ、読む、記録する。",
    },
  ],
  [
    "reading-quiz",
    {
      color: "#362e51",
      art: <Quiz />,
      heading: ["読書タイプ診断"],
      label: "つみほん",
      note: `全${readingQuestions.length}問　・　${readingTypes.length}タイプ`,
    },
  ],
  [
    "updates",
    {
      color: "#10413e",
      art: <Postage />,
      heading: ["更新履歴"],
      label: "つみほん",
      note: "新機能と改善のお知らせ",
    },
  ],
  [
    "guides",
    {
      color: "#183a38",
      art: <GuideDesk />,
      heading: ["つみほんの使い方"],
      label: "使い方ガイド",
      note: "本の登録から、読書の記録まで。",
    },
  ],
]);
for (const genre of blogCategories) {
  covers.set(`blog-${genre.slug}`, {
    color: genreColors[genre.slug],
    art: <GenreArt genre={genre} print />,
    heading: [genre.name],
    label: "つみほんブログ",
    note: genre.description,
  });
}
for (const guide of guides) {
  covers.set(`guide-${guide.slug}`, {
    color: "#183a38",
    art: <GuideDesk />,
    heading: guide.titleParts,
    label: "つみほんの使い方",
  });
}
