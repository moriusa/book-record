import {
  FrontBib,
  FrontCollar,
  FrontPortrait,
} from "@/components/ui/BookshopCat";

const light = "#ffe3a0";
const paper = "#fff2d4";
const ink = "#102f35";
const copper = "#c66b42";

function Spark() {
  return <path fill={light} d="M97 49q6-1 7-9 1 8 7 9-6 1-7 9-1-8-7-9" />;
}

export const landscapes = [
  {
    word: "星空",
    sky: "#233c5b",
    scene: () => (
      <>
        <Spark />
        <path d="m28 52 13-19 20 11 14-22 22 15" stroke={light} fill="none" />
        <g fill={light}>
          <path d="M65 22q9-1 10-12 1 11 10 12-9 1-10 12-1-11-10-12M21 52q6-1 7-9 1 8 7 9-6 1-7 9-1-8-7-9" />
          <circle cx="41" cy="33" r="2.5" />
          <circle cx="61" cy="44" r="3" />
          <circle cx="97" cy="37" r="2" />
        </g>
        <path fill="#53758b" d="m0 75 34-16 10 7 28-15 48 21v24H0Z" />
        <path fill="#cdd5bc" d="m54 61 18-10 17 8-11-2-4 2-6-2Z" />
        <path
          fill={ink}
          d="M0 77Q26 59 62 75l28-7 10-27 9 25-3-2 14 20v12H0Zm10-7 8-20 10 23Z"
        />
        <path
          fill="#426e78"
          d="M40 72h42L60 78l27 3-9 5 38 10H16l46-14-12-4 13-4Z"
        />
        <path stroke={light} d="M54 74h8m-6 4h13m-19 6h10m-22 6h15" />
      </>
    ),
  },
  {
    word: "鉄道",
    sky: "#253951",
    scene: () => (
      <>
        <path d="M55 13a13 13 0 1 0 12 20q-17 2-12-20" fill={light} />
        <path d="M0 53q26-22 51-6t69-9v58H0Z" fill="#487275" />
        <path d="M0 60h120v36H0Z" fill={ink} />
        {[3, 33, 63, 93].map((x) => (
          <path
            key={x}
            transform={`translate(${x} 74)`}
            d="M0 22v-7a12 12 0 1 1 24 0v7"
            fill="#487275"
          />
        ))}
        <path d="M0 47h67V43h14v6h9v-9h7v11l6 8H0Z" fill={ink} />
        <path
          d="M0 54h63"
          stroke={light}
          strokeWidth="6"
          strokeDasharray="5 4"
        />
        <path stroke={light} d="M0 62h120m-120 4h120" />
        <path
          fill={light}
          d="M71 47h6v6h-6Zm23-9q2-10-12-10-7 0-13-4 3 8 13 8t12 6"
        />
      </>
    ),
  },
  {
    word: "雪国",
    sky: "#324867",
    scene: () => (
      <>
        <circle cx="77" cy="30" r="12" fill={light} />
        <path d="M0 67 34 34l15 16 16-8 26 19 29-14v49H0Z" fill="#829eb1" />
        <path d="m19 50 15-16 16 17-10-6-5 5-6-6Z" fill={paper} />
        <path d="M0 75q46-16 120 4v17H0" fill="#dae4df" />
        <path d="M44 76V60l19-16 19 16v16Z" fill="#7b4430" />
        <path d="M75 53v-9" stroke="#ca8058" strokeWidth="5" />
        <path
          d="m38 63 25-20 25 20"
          fill="none"
          stroke={paper}
          strokeWidth="5"
        />
        <path fill={light} d="M51 63h8v8h-8zm16 0h8v8h-8Z" />
        <path d="M0 92q38-25 120-12v16H0" fill={paper} />
        <path fill={ink} d="m13 81 12-23-5 2 10-21 9 21-5-2 10 23Z" />
        <path
          d="m18 48 2-1m32-17 2 1m-11 5h2m42 5h2m9 31h2M47 16h2"
          stroke={paper}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </>
    ),
  },
  {
    word: "海辺",
    sky: "#33747c",
    scene: () => (
      <>
        <circle cx="44" cy="37" r="16" fill={light} />
        <path d="M0 50h120v46H0" fill="#163f53" />
        <path fill="#89b8a8" d="M0 59q30 9 66 6t54-5v17L0 89Z" />
        <path fill="#e4c387" d="M0 70q63 20 120-5v31H0Z" />
        <path
          d="M18 64h29m-22-8h38M5 69q51 17 109-2"
          stroke={paper}
          fill="none"
          strokeWidth="2"
        />
        <path d="M72 33 54 58h18Zm4 5v20h14Z" fill={paper} />
        <path d="m50 60 44 0-9 6H58Z" fill={copper} />
        <path
          stroke={ink}
          d="M60 26q6-1 10 5 1-7 9-9"
          fill="none"
          strokeWidth="2"
        />
      </>
    ),
  },
  {
    word: "花火",
    sky: "#292949",
    scene: () => (
      <>
        {(
          [
            [46, 35, 0.8, "#f9be63"],
            [86, 56, 0.6, "#ec9178"],
            [24, 65, 0.33, "#95cec9"],
          ] as const
        ).map(([x, y, k, color]) => (
          <g
            key={x}
            transform={`translate(${x} ${y}) scale(${k})`}
            stroke={color}
            fill="none"
          >
            <circle r="20" strokeWidth="14" strokeDasharray="2 4.28" />
            <circle r="8" strokeWidth="6" strokeDasharray="2 3.03" />
            <circle r="30" strokeWidth="2.5" strokeDasharray="2 7.425" />
          </g>
        ))}
        <path
          d="M0 88 12 70l16 15 12-5 9 5 9-11 10 8 11-4 7 3 12-13 22 14v14H0"
          fill="#101f31"
        />
        <path
          d="M4 88h36m17 0h43"
          stroke={light}
          strokeWidth="3"
          strokeDasharray="3 4"
        />
      </>
    ),
  },
  {
    word: "砂漠",
    sky: "#884639",
    scene: () => (
      <>
        <circle cx="68" cy="43" r="24" fill="#ffd480" />
        <path d="M0 62q62-26 120-8v42H0Z" fill="#c06139" />
        <path d="M0 82q41 4 75-18t45-15v47H0Z" fill="#efa953" />
        <path d="M0 60q27 0 66 21t54 5v10H0Z" fill="#653338" />
        <path
          d="M26 73q8-19 1-32m3 3q-6-14-16-4 9-3 16 4-3-18 12-16-10 2-12 16 8-13 17-5-10-2-17 5 11-5 15 9-9-9-15-9-16-5-17 9 7-7 17-9"
          fill={ink}
          stroke={ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  {
    word: "桜色",
    sky: "#6f4356",
    scene: () => (
      <>
        <circle cx="76" cy="41" r="19" fill="#ffe3b4" />
        <path
          d="M0 94q32-27 41-60M24 68q31-22 75-1M31 54l-12-19"
          fill="none"
          stroke="#3b2434"
          strokeWidth="5"
        />
        {[
          [39, 38, 1],
          [34, 62, 0.75],
          [61, 58, 0.6],
          [79, 68, 1.08],
          [18, 45, 0.62],
          [55, 28, 0.52],
        ].map(([x, y, k]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
            {[0, 72, 144, 216, 288].map((angle) => (
              <path
                key={angle}
                transform={`rotate(${angle})`}
                d="M0 1Q-11-9-3-15l3 4 3-4Q11-9 0 1"
                fill="#ffcec5"
              />
            ))}
            <circle r="3" fill="#ba593e" />
          </g>
        ))}
        <path
          d="M44 83q0-8 10-9-1 9-10 9m51-7q1 8 10 8-2-7-10-8M20 32q0-8 7-8-1 7-7 8"
          fill="#ffd5d3"
        />
      </>
    ),
  },
  {
    word: "紅葉",
    sky: "#24463e",
    scene: () => (
      <>
        <path d="M0 89Q14 24 54 87 87 40 120 82v14H0" fill="#527560" />
        <g transform="rotate(17 60 52)">
          <path
            d="m60 12 8 26 19-13-8 22 22-2-25 15 12 8-28-3-28 3 12-8-25-15 22 2-8-22 19 13Z"
            fill="#ef7139"
          />
          <path
            d="M60 84V25M42 36l18 26 18-26M34 50l26 12 26-12"
            stroke={light}
            strokeWidth="2"
            fill="none"
          />
        </g>
        <path
          fill="#f6bc60"
          d="M84 80q0-12 16-14-5 12-16 14M21 29q1 11 12 12 0-9-12-12"
        />
      </>
    ),
  },
  {
    word: "雨の日",
    sky: "#345166",
    scene: () => (
      <>
        <path
          stroke="#a0c8c4"
          strokeWidth="2"
          d="m16 48-3 6m13-21-4 7m22-23-4 7m38-4-3 6m15 11-4 7m-68 23-3 7m21-17-5 10m59 3-3 6m19-14-4 9m-27-6-3 6"
        />
        <ellipse cx="60" cy="84" rx="40" ry="4" fill="#659798" />
        <path
          d="M60 24v46a7 7 0 1 1-14 0"
          fill="none"
          stroke={light}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M17 56q43-9 86 0C95 18 25 18 17 56" fill="#be5036" />
        <path d="M40 54q20-7 40 0Q72 30 60 28 47 30 40 54" fill="#ffab65" />
        <path
          d="M17 56q12-10 23-2 20-9 40 0 12-8 23 2"
          stroke="#ffcc94"
          strokeWidth="2"
          fill={ink}
        />
      </>
    ),
  },
  {
    word: "虹色",
    sky: "#565686",
    scene: () => (
      <>
        {["#eb7463", "#f7b95c", "#ffe6aa", "#81b18c", "#5aabc1"].map(
          (color, i) => (
            <path
              key={color}
              d={`M${12 + i * 6} 70a${48 - i * 6} ${48 - i * 6} 0 0 1 ${96 - i * 12} 0`}
              stroke={color}
              strokeWidth="6.4"
              fill="none"
            />
          ),
        )}
        <path
          d="M0 68q8-16 21-5 11-9 21 6h33q6-12 17-8 13-14 28 1v34H0Z"
          fill="#fce9c6"
        />
        <path d="M0 82q48-19 120 6v8H0" fill="#6c9484" />
        <path d="M120 77Q48 76 26 96h94" fill="#264d51" />
      </>
    ),
  },
  {
    word: "夕焼け",
    sky: "#954550",
    scene: () => (
      <>
        <path d="M0 54q80-23 120-5v47H0" fill="#db7548" />
        <circle cx="61" cy="58" r="23" fill="#ffde81" />
        <path d="M0 66 23 49l32 22 43-11 22-16v52H0Z" fill="#65394a" />
        <path d="m0 87 20-13 19 4 20-5 16 4 23-14 22 5v28H0" fill="#243241" />
        <path
          d="M26 86V36m-10 7h21M87 85V49m-8 7h17"
          stroke={ink}
          strokeWidth="3"
        />
        <path
          d="M0 33q11 5 26 10 26 17 61 13l33-9M0 39q12 6 26 9 26 18 61 11l33-8"
          stroke={ink}
          fill="none"
        />
        <path
          d="M51 26q6-1 8 5 3-6 9-5m4 9q4 1 5 4 4-4 7-3"
          fill="none"
          stroke={ink}
          strokeWidth="2"
        />
      </>
    ),
  },
  {
    word: "南極",
    sky: "#163c57",
    scene: () => (
      <>
        <path
          fill="#5b9d9b"
          d="M0 37Q27 39 56 13 33 44 0 51M63 32Q79 30 94 19 85 34 66 41Z"
        />
        <path fill="#acd6db" d="m0 80 21-30 18 22 26-14 9 2 16-21 30 35v22H0" />
        <path
          fill="#fff4da"
          d="M0 74q67 10 120-8v30H0Zm67-13 23-22 18 21-18-11-6 8-5-4Z"
        />
        <path
          fill={ink}
          d="M36 79q-8-10-3-28 0-22 14-22 15 0 15 21 7 23-3 29Z"
        />
        <path fill={paper} d="M42 77q-6-26 13-35 9 14 3 35Z" />
        <path fill="#d28c3d" d="M60 37l12 5-12 3M37 80q7-8 14 0m1 0q8-8 13 0" />
        <circle cx="54" cy="37" r="2" fill={paper} />
        <path fill={ink} d="M42 48q9 5 0 19-6-10 0-19" />
      </>
    ),
  },
  {
    word: "飛行機",
    sky: "#365378",
    scene: () => (
      <>
        <path
          d="M0 71q8-15 23-5 17-6 23 10 21-8 28 4 16-21 25-12 9-8 21 2v26H0Z"
          fill="#90aab8"
        />
        <path
          d="M0 85q9-8 21-2 14-8 27 6 17-6 34 0 22-18 38-8v15H0Z"
          fill="#fce5b8"
        />
        <g transform="rotate(-25 60 48)">
          <path d="M0 45h33M0 51h33" stroke={light} strokeWidth="2" />
          <path
            d="M22 42h12l6 5h12L42 18h10l19 29h19q17 5 0 10H71L52 84H42l10-27H40l-6 5H22l7-10Z"
            fill={paper}
          />
          <path
            d="M44 52h39"
            stroke={ink}
            strokeWidth="3"
            strokeDasharray="3 4"
          />
        </g>
      </>
    ),
  },
  {
    word: "森林",
    sky: "#2c6256",
    scene: () => (
      <>
        <circle cx="54" cy="32" r="17" fill={light} />
        <path d="M0 64q12-15 44-5t76-24v61H0" fill="#749679" />
        <path
          d="M48 60Q81 68 63 72T82 96H26q-1-10 29-20t-7-16"
          fill="#edd69b"
        />
        {[
          [15, 86, 1],
          [39, 76, 0.69],
          [96, 88, 1.18],
          [78, 71, 0.56],
          [111, 91, 0.66],
        ].map(([x, y, k]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${k})`}
            fill={ink}
            d="M-2 0v-12l-19 4 11-20-5 2 10-21-5 2L0-69l10 24-5-2 10 21-5-2L21-8 2-12V0Z"
          />
        ))}
      </>
    ),
  },
] as const;

export const everyday = [
  {
    word: "喫茶店",
    sky: "#804536",
    scene: () => (
      <>
        <Spark />
        <path d="M0 66H120V96H0Z" fill="#4c302e" />
        <ellipse fill="#bf8052" cx="58" cy="79" rx="45" ry="6" />
        <path
          fill="none"
          stroke="#fee5b1"
          strokeWidth="5"
          d="M79 50q23-2 11 13-6 7-15 6"
        />
        <path fill="#ffedc8" d="M27 47h56q-3 30-24 30H48Q31 75 27 47" />
        <ellipse cx="55" cy="47" rx="28" ry="6" fill="#fff3d9" />
        <ellipse cx="55" cy="48" rx="24" ry="4" fill="#4b2c2b" />
        <path
          d="M49 38c6-7-10-9 2-19M61 37c9-8-8-12 6-24"
          fill="none"
          stroke={light}
          strokeWidth="2"
        />
        <path
          d="M30 58q26 6 50 0M32 62q22 6 46 0"
          stroke={copper}
          fill="none"
        />
      </>
    ),
  },
  {
    word: "手紙",
    sky: "#634059",
    scene: () => (
      <>
        <Spark />
        <g transform="rotate(-11 60 60)">
          <path d="M24 38h72v44H24Z" fill="#f6d89d" />
          <path d="m24 82 36-28 36 28Z" fill="#fbebc6" stroke="#be8848" />
          <path d="m24 38 36 28 36-28Z" fill="#fff8df" stroke="#be8848" />
          <circle cx="60" cy="62" r="9" fill="#ac4731" />
          <path d="m60 56 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill={light} />
        </g>
        <path d="M16 32h20m-7-6h20m-8-6h14" stroke={light} />
      </>
    ),
  },
  {
    word: "パン屋",
    sky: "#7f4334",
    scene: () => (
      <>
        <path fill="#512f28" d="M0 71h120v25H0Z" />
        <ellipse cx="60" cy="78" rx="49" ry="7" fill="#cd9357" />
        <path fill="#bd6a31" d="M15 70Q15 36 56 36t47 34Q58 89 15 70Z" />
        <path fill="#f4ba68" d="M15 68Q15 31 56 31t47 37Q58 81 15 68Z" />
        <path
          fill="#ac562a"
          d="M26 59q2-20 20-24L31 59Zm21 2q3-21 18-28L53 61Zm23-1q-1-14 9-23l-4 24Z"
        />
        <path
          d="M51 26q-5-4 0-9m10 9q-4-7 2-13m9 15q-3-4 1-8"
          stroke={paper}
          strokeWidth="2"
          fill="none"
        />
      </>
    ),
  },
  {
    word: "ピアノ",
    sky: "#57446b",
    scene: () => (
      <>
        <Spark />
        <path d="M0 55h120v41H0Z" fill={ink} />
        <path d="M0 59h120v31H0Z" fill={paper} />
        <path
          d="M10 59v31m10-31v31m10-31v31m10-31v31m10-31v31m10-31v31m10-31v31m10-31v31m10-31v31m10-31v31m10-31v31"
          stroke={ink}
        />
        <path
          d="M10 59v18m10-18v18m20-18v18m10-18v18m10-18v18m20-18v18m10-18v18m20-18v18"
          stroke={ink}
          strokeWidth="6"
        />
        <path
          fill={light}
          d="M47 22 76 14v23a7 5-18 1 1-3-4V22l-23 6v15a7 5-18 1 1-3-4Z"
        />
      </>
    ),
  },
  {
    word: "時計",
    sky: "#1c5149",
    scene: () => (
      <>
        <Spark />
        <circle
          cx="60"
          cy="20"
          r="9"
          fill="none"
          stroke={light}
          strokeWidth="3"
        />
        <circle
          cx="60"
          cy="55"
          r="31"
          fill="#bb803d"
          stroke={light}
          strokeWidth="2"
        />
        <circle cx="60" cy="55" r="26" fill={paper} />
        <circle
          cx="60"
          cy="55"
          r="21"
          stroke="#976137"
          strokeWidth="5"
          strokeDasharray="2 8.996"
          fill="none"
          transform="rotate(-3 60 55)"
        />
        <path d="M48 47l12 8 10-15" stroke={ink} strokeWidth="3" fill="none" />
        <circle cx="60" cy="55" r="3" fill={copper} />
      </>
    ),
  },
  {
    word: "絵本",
    sky: "#294570",
    scene: () => (
      <>
        <path
          d="M15 50q23-12 45 2 21-14 45-2v33q-22-10-45 4-20-13-45-4Z"
          fill={copper}
        />
        <path
          d="M19 45q22-10 41 2 17-12 41-2v33q-21-8-41 4-21-12-41-4Z"
          fill={paper}
        />
        <path d="M60 47v35" stroke="#ba834a" strokeWidth="2" />
        <path
          fill="#507b6d"
          d="M24 71q11-20 30-6v7q-19-6-30-1Zm42 1q12-16 29-13v11q-9-4-29 2"
        />
        <path
          d="m60 11 4 9 10 2-7 7 2 10-9-5-9 5 2-10-7-7 10-2Z"
          fill={light}
        />
        <circle cx="33" cy="52" r="5" fill={copper} />
      </>
    ),
  },
  {
    word: "自転車",
    sky: "#275559",
    scene: () => (
      <>
        <path fill="#497a69" d="M0 70q26-22 63-8t57-16v50H0" />
        <path d="M0 85h120" stroke={light} strokeWidth="2" />
        <g stroke={paper} fill="none" strokeWidth="3">
          <circle cx="30" cy="67" r="17" />
          <circle cx="90" cy="67" r="17" />
        </g>
        <path
          d="M30 67 48 44l9 23H30ZM57 67l21-23H48l-4-10M90 67 74 33h10"
          fill="none"
          stroke="#ffab74"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M37 33h16m20 0h13"
          stroke={ink}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="57" cy="67" r="5" fill={light} />
      </>
    ),
  },
  {
    word: "日記",
    sky: "#6c3c48",
    scene: () => (
      <>
        <g transform="rotate(-10 56 56)">
          <rect x="28" y="25" width="51" height="58" rx="4" fill="#c1925e" />
          <rect
            x="28"
            y="21"
            width="51"
            height="58"
            rx="3"
            fill="#1f4944"
            stroke={light}
            strokeWidth="2"
          />
          <path d="M37 21v58m7-23h27m-22 6h17" stroke={light} />
          <path d="M58 30a10 10 0 1 0 8 15q-12 0-8-15" fill={light} />
        </g>
        <path d="M76 80 92 25l6 2-16 54-6 7Z" fill="#f3c479" />
        <path d="m78 73 12-41 6 2-12 41Z" fill="#193239" />
      </>
    ),
  },
  {
    word: "ケーキ",
    sky: "#804052",
    scene: () => (
      <>
        <ellipse cx="60" cy="79" rx="48" ry="6" fill="#c38e60" />
        <path d="M23 50h73v26H23Z" fill="#efc080" />
        <path
          fill="#fff3cf"
          d="M23 60h73v7H23ZM23 51q-3-8 3-9l62-7 8 8v12q-7 7-12 0-5 12-12 0-6 7-10 0-6 14-13 0-6 9-13 0-5 9-13 0Z"
        />
        <path
          d="M48 31q12-11 24 0c2 10-7 15-12 17-6-4-14-8-12-17"
          fill="#bf352d"
        />
        <path fill="#629573" d="m60 33-13-13 12 4 6-9 1 10 10-1Z" />
        <path stroke={light} strokeWidth="2" d="M54 34v2m10-3v2m-4 3v2" />
      </>
    ),
  },
  {
    word: "香水",
    sky: "#584973",
    scene: () => (
      <>
        <Spark />
        <path
          fill="#b8a5c6"
          d="M26 53q0-13 26-16V26h16v11q26 3 26 16v27H26Z"
          stroke={light}
          strokeWidth="2"
        />
        <path d="M32 54h56v21H32Z" fill="#b45963" />
        <path fill={light} d="m42 17 7-6h22l7 6-9 10H51Zm3 35h30v19H45Z" />
        <path
          d="M60 55q1 6 6 6-5 1-6 7-1-6-6-7 5 0 6-6M50 30h20v6H50Z"
          fill={ink}
        />
      </>
    ),
  },
  {
    word: "カメラ",
    sky: "#26534a",
    scene: () => (
      <>
        <path d="M30 37v-8h12v8m3 1 6-13h20l6 13" fill="#e4bd7d" />
        <rect
          x="17"
          y="35"
          width="86"
          height="45"
          rx="5"
          fill={ink}
          stroke={light}
          strokeWidth="2"
        />
        <path d="M18 41h84" stroke={light} strokeWidth="8" />
        <circle
          cx="60"
          cy="57"
          r="19"
          fill={ink}
          stroke={light}
          strokeWidth="3"
        />
        <circle cx="60" cy="57" r="13" fill="#3f807d" />
        <circle cx="60" cy="57" r="8" fill="#142e42" />
        <circle cx="66" cy="51" r="4" fill={paper} />
        <circle cx="28" cy="54" r="3" fill={copper} />
      </>
    ),
  },
  {
    word: "紅茶",
    sky: "#8a4d33",
    scene: () => (
      <>
        <path
          fill="none"
          d="M75 42q35-11 22 12T76 59"
          stroke={light}
          strokeWidth="6"
        />
        <path
          fill={paper}
          d="M40 42q17-11 38 0 16 17-2 35H40L11 42h13l12 12Zm-2-4 11-8h20l12 8Z"
        />
        <circle cx="59" cy="26" r="5" fill={light} />
        <path
          stroke="#bd7745"
          d="M36 53h48M38 70h43M32 78h53"
          strokeWidth="3"
        />
        <path
          d="M61 67q-1-10 12-10-1 9-12 10m-3 0Q49 67 46 56q12 0 12 11"
          fill="#4e7c63"
        />
      </>
    ),
  },
  {
    word: "ランプ",
    sky: "#283a54",
    scene: () => (
      <>
        <Spark />
        <circle cx="60" cy="52" r="34" fill="#c38942" opacity=".25" />
        <path
          d="M60 38V18a10 10 0 0 1 20 0v15"
          stroke={light}
          strokeWidth="3"
          fill="none"
          transform="translate(-10 0)"
        />
        <path
          d="M37 39h46l-6 38H43Z"
          fill="#f5a23f"
          stroke={ink}
          strokeWidth="4"
        />
        <path
          d="M33 40 60 21l27 19Zm7 36h40l5 7H35Z"
          fill="#b85d31"
          stroke={light}
          strokeWidth="2"
        />
        <path d="M58 46Q71 56 67 71H53q-6-10 5-25" fill={paper} />
      </>
    ),
  },
  {
    word: "台所",
    sky: "#426863",
    scene: () => (
      <>
        <path d="M0 77h120v19H0Z" fill="#c9aa7b" />
        <path
          d="M50 39q11-6 20 0M14 52h13m66 0h13"
          stroke={ink}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M25 50h70q1 27-11 27H36Q24 77 25 50M20 47q40-20 80 0Z"
          fill="#ce5735"
        />
        <path d="M23 48h74M34 56v11" stroke={paper} strokeWidth="3" />
        <path
          d="M42 34q-8-6 0-13m18 9q-8-6 0-15m18 19q-7-6 0-13"
          fill="none"
          stroke={light}
          strokeWidth="2"
        />
      </>
    ),
  },
] as const;

export const stories = [
  {
    word: "灯台",
    sky: "#1c5150",
    scene: () => (
      <>
        <Spark />
        <path d="M0 66h120v30H0Z" fill="#468181" />
        <path fill="#ffe398" opacity=".5" d="M66 39 1 25v31l65-14Z" />
        <path fill="#fceace" d="m61 75 6-28h11l5 28Z" />
        <path fill={copper} d="m64 58 15-5 1 7-18 6Zm-2-21 10-10 11 10Z" />
        <path d="M66 38h13v8H66Z" fill={light} />
        <path d="M63 47h19m-10-19v-6" stroke={ink} strokeWidth="3" />
        <path fill={ink} d="M29 96q19-29 51-25l13-9 27 19v15Z" />
        <path
          d="M0 76q8-4 16 0t16 0m-22 9h20M3 70h40m39 13h27"
          fill="none"
          stroke={light}
          strokeWidth="1.5"
        />
      </>
    ),
  },
  {
    word: "図書館",
    sky: "#24514a",
    scene: () => (
      <>
        <path d="M15 96V43l45-23 45 23v53" fill="#0d302e" />
        <path d="M8 46 60 19l52 27H8ZM20 85h80v7H20Z" fill="#be8653" />
        <path
          d="M14 46h92M16 40l44-24 44 24M16 91h88"
          stroke={light}
          fill="none"
          strokeWidth="2"
        />
        {[24, 41, 73, 90].map((x) => (
          <path key={x} d={`M${x} 50h6v31h-6Z`} fill="#f8e1b7" />
        ))}
        <path d="M52 84V65a8 8 0 0 1 16 0v19Z" fill={light} />
        <path stroke={ink} d="M60 55v30m-10-18h20" />
        <circle cx="60" cy="33" r="6" fill={light} />
      </>
    ),
  },
  {
    word: "子猫",
    sky: "#35526b",
    scene: () => (
      <>
        <Spark />
        <circle cx="60" cy="55" r="37" fill="#ecb662" />
        <g
          transform="translate(58 17) scale(.83)"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d="M-42 96Q-38 75-21 61l5-12h32l5 12Q38 75 42 96"
            fill="#102829"
          />
          <FrontBib />
          <FrontCollar />
          <g transform="rotate(-9 0 51)">
            <FrontPortrait />
          </g>
        </g>
        <path d="M0 86h120v10H0Z" fill="#894635" />
        <path fill="#f5e6bf" d="M30 88q0-17 18-7l1 7Zm39 0q0-17 19-7l1 7Z" />
      </>
    ),
  },
  {
    word: "くじら",
    sky: "#264463",
    scene: () => (
      <>
        <path d="M0 67q50 16 120-5v34H0" fill="#338082" />
        <path
          d="M12 57Q18 27 55 47t42-5q-17-4-14-15 11 0 15 9 3-9 15-8-4 14-12 15Q95 78 47 79 16 79 12 57"
          fill="#79b7bc"
        />
        <path d="M12 57q30 16 65 12-51 25-65-12" fill={paper} />
        <circle fill={ink} cx="32" cy="53" r="3" />
        <path d="M46 60q10 0 18 15-18-3-18-15" fill="#376780" />
        <path
          d="M39 42q-3-18-15-15m16 15q5-24 15-17M39 42V14"
          stroke={paper}
          strokeWidth="2"
          fill="none"
        />
      </>
    ),
  },
  {
    word: "魔法",
    sky: "#49395e",
    scene: () => (
      <>
        <Spark />
        <path
          d="M35 64Q55 13 87 19 69 29 82 65"
          fill="#191e38"
          stroke="#e1a860"
          strokeWidth="2"
        />
        <path d="M41 49q17 9 37 0l3 11q-23 11-44 0" fill="#ce6643" />
        <path
          d="M16 69q26-15 44-6 22-9 45 6-37 20-89 0"
          fill="#1b2744"
          stroke={light}
          strokeWidth="2"
        />
        <path
          fill={light}
          d="m62 43 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1ZM24 37q8-1 9-10 1 9 9 10-8 0-9 11-1-11-9-11"
        />
      </>
    ),
  },
  {
    word: "おばけ",
    sky: "#42365b",
    scene: () => (
      <>
        <Spark />
        <path fill="#201e39" d="M0 60q30-9 61 7t59-12v41H0Z" />
        <path
          d="M25 73q13-1 12-30a23 23 0 0 1 46 0q-1 26 9 30-8 11-18-1-11 14-19 1-11 11-16-1-7 10-14 1"
          fill={paper}
        />
        <g fill={ink}>
          <ellipse cx="52" cy="42" rx="3" ry="5" />
          <ellipse cx="69" cy="42" rx="3" ry="5" />
          <path d="M55 51q6 4 12 0-6 13-12 0" />
        </g>
        <path d="M46 59q12-9 14 4 4-13 14-4L60 70Z" fill={copper} />
      </>
    ),
  },
  {
    word: "恐竜",
    sky: "#714531",
    scene: () => (
      <>
        <circle cx="76" cy="38" r="19" fill={light} />
        <path d="M0 68 25 49l25 9 58-15 12 18v35H0Z" fill="#527360" />
        <path
          d="M10 74q21 1 33-14 5-7 18-4 17 4 16-19-2-17 11-16 9 0 11 10-3 5-12 4 6 22-1 35v13h-9l-3-11H56l-4 11h-9l2-14Q21 84 10 74Z"
          fill="#163e36"
        />
        <circle cx="88" cy="27" r="2" fill={light} />
        <path d="M0 92q47-16 120-5v9H0" fill="#0d302b" />
        <path
          d="M17 85q0-28-16-26 14 5 16 26-3-30 15-36-10 13-15 36"
          fill="#b6b16a"
        />
      </>
    ),
  },
  {
    word: "海賊",
    sky: "#37516a",
    scene: () => (
      <>
        <path d="M0 77q34-10 68 1t52-10v28H0Z" fill="#133544" />
        <path d="M56 14v60m24-38v37" stroke={ink} strokeWidth="3" />
        <path fill={ink} d="M15 65h89L88 82H31Zm41-51 23 6-23 6Z" />
        <path
          fill={paper}
          d="M52 28Q25 42 20 61h32Q44 43 52 28M60 29q15 10 15 32H60q6-16 0-32m24 12 16 20H84Z"
        />
        <path d="M36 46l9 9m0-9-9 9" stroke={copper} strokeWidth="3" />
        <path
          d="M0 82q10-5 20 0t20 0 20 0 20 0 20 0 20 0"
          stroke="#84c6c0"
          strokeWidth="2"
          fill="none"
        />
      </>
    ),
  },
  {
    word: "探偵",
    sky: "#763b32",
    scene: () => (
      <>
        <Spark />
        <path d="M0 78q70-15 120-2v20H0" fill="#39292b" />
        <g transform="rotate(-8 51 55)">
          <path fill="#ebc582" d="M24 30h59v49H24Z" />
          <path
            d="M32 38h38m-38 8h28m-28 8h42m-42 8h26m-26 8h34"
            stroke="#976332"
            strokeWidth="2"
          />
        </g>
        <path
          d="M68 56 92 80"
          stroke={ink}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle
          cx="55"
          cy="42"
          r="23"
          fill={ink}
          stroke={light}
          strokeWidth="3"
        />
        <circle cx="55" cy="42" r="18" fill="#79a7a0" />
        <path d="M42 41q1-9 11-12" fill="none" stroke={paper} strokeWidth="3" />
        <path d="m51 39 8 10m0-10-8 10" stroke="#914331" strokeWidth="3" />
      </>
    ),
  },
  {
    word: "宇宙",
    sky: "#242e57",
    scene: () => (
      <>
        <Spark />
        <g transform="rotate(-26 60 51)">
          <circle cx="60" cy="51" r="27" fill="#ec9853" />
          <path
            fill="none"
            stroke="#b74b36"
            strokeWidth="6"
            d="M39 34q19 10 42 0M36 62q24 14 48 0"
          />
          <path
            d="M33 43C-35 60 158 61 87 43"
            fill="none"
            stroke={light}
            strokeWidth="5"
          />
        </g>
        <circle cx="29" cy="34" r="7" fill="#82c6c2" />
        <circle cx="94" cy="70" r="4" fill={light} />
      </>
    ),
  },
  {
    word: "きつね",
    sky: "#264f50",
    scene: () => (
      <>
        <path fill="#3b705d" d="m0 77 13-36 17 40 62 3 21-42 7 49v5H0Z" />
        <path
          fill="#e48340"
          d="M24 19 51 35h18l27-16-8 30 12 13-40 23-40-23 12-13Z"
        />
        <path fill="#833d30" d="m31 29 14 9-9 6Zm58 0-14 9 9 6Z" />
        <path fill={paper} d="M20 62q25-11 40 13 15-24 40-13L60 85Z" />
        <path
          fill="#182932"
          d="M38 50q13 0 14 9-10 0-14-9m44 0q-13 0-14 9 10 0 14-9M54 73q6-4 12 0l-6 7Z"
        />
      </>
    ),
  },
  {
    word: "遊園地",
    sky: "#503c5a",
    scene: () => (
      <>
        <Spark />
        <circle
          cx="60"
          cy="47"
          r="32"
          fill="none"
          stroke={light}
          strokeWidth="2"
        />
        {Array.from({ length: 10 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 36} 60 47)`}>
            <path d="M60 47V15" stroke="#d69565" strokeWidth="1.5" />
            <circle cx="60" cy="15" r="5" fill={i % 2 ? light : "#e27552"} />
          </g>
        ))}
        <path d="m43 87 17-40 17 40" stroke={ink} strokeWidth="4" fill="none" />
        <circle cx="60" cy="47" r="5" fill={light} />
        <path fill={ink} d="M0 77 16 65l18 18h57l14-19 15 17v15H0Z" />
      </>
    ),
  },
  {
    word: "王様",
    sky: "#713b50",
    scene: () => (
      <>
        <path d="M22 36 44 50 60 22 76 50 98 36 87 74H33Z" fill="#f1b85b" />
        <path d="M31 66h58v10H31Z" fill={light} />
        <path
          d="M34 71h52"
          stroke={copper}
          strokeWidth="4"
          strokeDasharray="4 4"
        />
        <path d="m60 39 9 12-9 12-9-12Z" fill="#20716b" />
        <g fill={light}>
          <circle cx="22" cy="36" r="5" />
          <circle cx="98" cy="36" r="5" />
          <circle cx="60" cy="22" r="6" />
        </g>
      </>
    ),
  },
  {
    word: "うさぎ",
    sky: "#3c4b71",
    scene: () => (
      <>
        <Spark />
        <circle cx="77" cy="37" r="22" fill="#fbd484" />
        <path d="M0 74q32-17 74-2t46-19v43H0Z" fill="#608575" />
        <path
          fill={paper}
          d="M53 82q-19-16-4-31C13 17 36 7 55 48H61C55 6 76 6 67 50 84 59 82 71 73 82Z"
        />
        <path
          fill="#e8a085"
          d="M48 41Q32 26 36 22q5-1 12 19M63 42q-1-23 3-22 3 2-3 22M57 68h7l-4 4Z"
        />
        <g fill={ink}>
          <circle cx="49" cy="63" r="2.5" />
          <circle cx="71" cy="63" r="2.5" />
        </g>
        <path d="M0 92q32-22 65-9 34-18 55-5v18H0Z" fill="#163d3a" />
      </>
    ),
  },
] as const;
