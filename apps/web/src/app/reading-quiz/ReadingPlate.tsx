import { watchingCat } from "./WatchingCat";
import type { readingTypes } from "@/lib/readingQuiz";

type Slug = (typeof readingTypes)[number]["slug"];

// The page and the social preview use the same miniature bookplate.
export const bindings = {
  "familiar-reader": "#164439",
  "notebook-reader": "#58344a",
  "immersed-reader": "#213659",
  "close-reader": "#403359",
  "wandering-reader": "#315045",
  "collecting-reader": "#63422e",
  "adventuring-reader": "#12465a",
  "mapping-reader": "#244442",
} satisfies Record<Slug, string>;

const gold = "#f3cc85";
const paper = "#fff0c6";
const red = "#d16741";
const ink = "#10292e";

export const scenes = {
  "familiar-reader": (
    <g>
      <path fill={paper} d="M64 157h120v24H64zM72 131h112v24H72z" />
      <path
        d="M186 129H79a14 14 0 0 0 0 28h107"
        stroke={red}
        strokeWidth="6"
        fill="none"
      />
      <path
        d="M179 157H69a14 14 0 0 0 0 28h110"
        stroke={gold}
        strokeWidth="6"
        fill="none"
      />
      <path stroke="#a37944" d="M81 143h97M72 171h98" />
      <path fill={red} d="M98 141h14v31l-7-6-7 6Z" />
      <path fill={paper} d="M91 86h63q0 40-28 40h-7Q91 126 91 86" />
      <path
        stroke={gold}
        strokeWidth="6"
        fill="none"
        d="M152 90q32-5 5 18l-10 2"
      />
      <path
        stroke={gold}
        strokeWidth="2"
        fill="none"
        d="M114 77q-9-8 0-18t0-18m16 36q-9-8 0-18"
      />
      <path fill={red} d="m122 91 4 9 8 3-8 3-4 9-4-9-8-3 8-3Z" />
    </g>
  ),
  "notebook-reader": (
    <g>
      <path
        fill={red}
        d="M53 119q28-10 68 9 36-19 71-9v65q-37-8-71 8-34-16-68-8Z"
      />
      <path
        fill={paper}
        stroke={ink}
        strokeWidth="2"
        d="M57 112q32-10 64 9 34-19 67-9v64q-36-8-67 8-31-16-64-8ZM121 121v63"
      />
      <path
        fill="none"
        stroke="#b5874d"
        strokeWidth="2"
        d="M69 128q23-3 41 6m-41 7q23-3 41 6m-41 8q15-2 24 0m43 8 36-6"
      />
      <path
        fill={gold}
        d="M137 149Q117 55 214 38l-9 37-22 8 16 3q-12 32-62 63"
      />
      <path
        fill="none"
        stroke={ink}
        strokeWidth="3"
        d="M127 161q30-66 75-110"
      />
    </g>
  ),
  "immersed-reader": (
    <g>
      <path fill={gold} d="M128 41a29 29 0 1 0 34 38q-40 2-34-38" />
      <path fill="#679090" d="M45 153l48-54 35 36 38-29 56 50-42 30H62Z" />
      <path
        fill={ink}
        d="M64 103l-13 31h6l-10 17h8l-11 19h17v15h6v-15h17l-11-19h8l-10-17h6Z"
      />
      <path fill={ink} d="M51 186q25-12 57-7l50-34 25 41Z" />
      <path fill={paper} d="M93 152l19-22 19 22v34H93Z" />
      <path fill={red} d="M80 159l32-37 33 37h-9l-24-26-24 26Z" />
      <path fill={ink} d="M100 163h8v10h-8zm15 0h10v23h-10z" />
      <path
        stroke={gold}
        fill="none"
        strokeWidth="2"
        d="M51 186h117M70 193h49m-22 6h26"
      />
    </g>
  ),
  "close-reader": (
    <g>
      <path stroke={paper} strokeWidth="12" d="M131 132l39 52" />
      <circle
        cx="111"
        cy="101"
        r="49"
        stroke={gold}
        fill={ink}
        strokeWidth="7"
      />
      <circle cx="111" cy="101" r="40" stroke={gold} fill="none" />
      <path
        fill={paper}
        d="M88 108q-2-24 19-27v8q-9 3-9 12h9v19H88zm27 0q-2-24 19-27v8q-9 3-9 12h9v19h-19Z"
      />
      <path d="M143 148l27 36" stroke={red} strokeWidth="13" />
    </g>
  ),
  "wandering-reader": (
    <g>
      <path fill="#699982" d="M44 159Q84 89 142 135Q180 102 223 145v42H44Z" />
      <path fill="#163736" d="M45 153q28-33 75-6t100-10v49H45Z" />
      <path
        fill={paper}
        d="M77 194q12-17 57-24t-7-16q-22-5 12-14-20 10-8 11 91 10 13 26-24 6-32 17Z"
      />
      <path stroke={gold} strokeWidth="6" d="M112 55v100" />
      <path fill={paper} d="M70 62h90l14 12-14 11H70Z" />
      <path fill={red} d="M146 93H68l-15 11 15 12h78Z" />
      <path fill={ink} d="M135 70h19v6h-19zM79 101h21v6H79z" />
    </g>
  ),
  "collecting-reader": (
    <g>
      <path
        fill="#184749"
        stroke={paper}
        strokeWidth="3"
        d="M91 87h57v14q16 9 16 29v39q0 16-16 16H91q-16 0-16-16v-39q0-20 16-29Z"
      />
      <path fill={red} d="M85 81h68v14H85Z" />
      <path
        fill={gold}
        d="M119 111q3 24 24 29-21 5-24 29-3-24-24-29 21-5 24-29M152 37l5 12 11 5-11 4-5 13-5-13-11-4 11-5ZM96 52l4 9 8 3-8 4-4 9-4-9-8-4 8-3Z"
      />
      <path stroke={gold} strokeWidth="2" fill="none" d="M85 126v37m68-21v22" />
    </g>
  ),
  "adventuring-reader": (
    <g>
      <path fill={paper} d="M125 60v84H60Q104 99 125 60M134 74l49 70h-49Z" />
      <path fill={red} d="M126 43l43 11-43 11Z" />
      <path fill={gold} d="M54 151h135l-24 23H79Z" />
      <path
        stroke={gold}
        strokeWidth="3"
        fill="none"
        d="M45 178q20 8 39 0t40 0 40 0 41 0m-151 10q36 8 61 0t47 2"
      />
      <path
        stroke={paper}
        strokeWidth="3"
        fill="none"
        d="M63 93q12-6 19 4 2-11 14-12m57-8q10-6 15 3 3-10 13-11"
      />
    </g>
  ),
  "mapping-reader": (
    <g>
      <path fill={paper} d="M50 94l43-12 43 12 42-12v91l-42 12-43-12-43 12Z" />
      <path fill="#d3af6b" d="M93 82l43 12v91l-43-12Z" />
      <path
        fill="none"
        stroke={ink}
        strokeDasharray="5 5"
        strokeWidth="3"
        d="M68 155C92 155 87 119 109 119S124 155 153 149"
      />
      <circle
        fill={paper}
        stroke={ink}
        strokeWidth="4"
        cx="68"
        cy="155"
        r="6"
      />
      <path
        fill={red}
        d="M153 149Q138 132 138 120a15 15 0 1 1 30 0q0 12-15 29Z"
      />
      <circle fill={paper} cx="153" cy="120" r="6" />
      <path fill={gold} d="M139 30l6 26 22 7-22 6-6 25-7-25-21-6 21-7Z" />
    </g>
  ),
} satisfies Record<Slug, React.ReactElement>;

export function ReadingPlate({
  slug,
  width = 320,
}: {
  slug: Slug;
  width?: number;
}) {
  return (
    <svg
      width={width}
      height={width * 0.8}
      viewBox="0 0 320 256"
      aria-hidden="true"
    >
      <path
        fill="none"
        stroke={gold}
        strokeWidth="2"
        d="M29 216V136a131 123 0 0 1 262 0v80Z"
      />
      <path
        fill="none"
        stroke={gold}
        strokeWidth="1"
        d="M36 208V136a124 116 0 0 1 248 0v72Z"
      />
      <g fill={gold}>
        <path d="M225 47q2 13 11 15-9 2-11 15-2-13-11-15 9-2 11-15M252 75l4 10 9 3-9 4-4 9-4-9-9-4 9-3Z" />
        <circle cx="191" cy="43" r="2" />
        <circle cx="65" cy="73" r="2" />
        <circle cx="232" cy="96" r="2" />
      </g>
      {scenes[slug]}
      <path
        fill={gold}
        d="M16 207h288v5H16ZM44 223h232v2H44ZM160 229l6 9-6 10-6-10ZM134 237h13v2h-13zm39 0h13v2h-13Z"
      />
      {watchingCat}
    </svg>
  );
}
