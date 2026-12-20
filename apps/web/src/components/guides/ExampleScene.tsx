import {
  CatCollar,
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Head,
  Tail,
} from "@/components/ui/BookshopCat";

import type { Guide } from "@/data/guides";

function DeskBooks() {
  return (
    <g>
      <path fill="#cf714a" d="M0 0h65v17H0a8.5 8.5 0 0 1 0-17Z" />
      <path fill="#ffe6ac" d="M2 4h61v9H2a4.5 4.5 0 0 1 0-9Z" />
      <path fill="#45837a" d="M-6 17h65a9 9 0 0 1 0 18H-6Z" />
      <path fill="#ffecca" d="M-4 21h62a5 5 0 0 1 0 10H-4Z" />
    </g>
  );
}

function Peek() {
  return (
    <>
      <Sky />
      <Spark x={182} y={16} />
      <g transform="translate(119 8)">
        <Tail d="M32 91C75 94 51 37 70 37q13 0 7 14" />
        <path
          fill="#102829"
          stroke="#edd29a"
          strokeWidth="2"
          d="M-42 96q1-19 20-32l3-13h38l3 13q19 13 20 32Z"
        />
        <FrontBib />
        <FrontCollar />
        <g transform="rotate(-10 0 54)">
          <FrontPortrait />
          <g stroke="#ffc672" strokeWidth="2" fill="none">
            <circle cx="-14" cy="37" r="10.5" />
            <circle cx="14" cy="37" r="10.5" />
            <path d="M-3.5 37q3.5-3 7 0m-28-2-5-2m54 2 5-2" />
          </g>
        </g>
        <Mitten x={23} y={88} />
        <g transform="translate(-93 59)">
          <DeskBooks />
        </g>
      </g>
    </>
  );
}

// Desk-level view. A darker cover supports the two leaves at the centre fold.
function OpenBook({
  centre,
  compact = false,
}: {
  centre: number;
  compact?: boolean;
}) {
  return (
    <g transform={`translate(${centre} 102) scale(1 ${compact ? 0.72 : 1})`}>
      <path fill="#be5634" d="M-55-20H55L62-3v3H-62v-3Z" />
      <path fill="#eab977" d="M-57-9H57v6Q31-7 0-1q-29-6-57-2Z" />
      <path
        fill="#ffedc8"
        stroke="#c49250"
        strokeWidth="1.3"
        d="M-50-27Q-23-31 0-20q23-11 50-7l7 20Q30-11 0-4q-30-7-57-3Z"
      />
      <path
        fill="none"
        stroke="#b88549"
        strokeWidth="1.6"
        d="M0-20V-4M-46-18q12-2 24 0m-26 6q12-1 36 2m24 0q18-3 36-2"
      />
    </g>
  );
}

function Reading() {
  return (
    <g>
      <Sky />
      <Spark x={182} y={16} />
      <Tail d="M144 93Q182 95 179 71t15-21" />
      <path
        fill="#102829"
        stroke="#e6cf9f"
        strokeWidth="2"
        d="M65 102Q67 71 90 54l24-4q37 4 43 52Z"
      />
      <path fill="#f5e6bf" d="M85 61l28-3-14 32-3-4-6 12-14-11Z" />
      <CatCollar band="M83 55q23 5 34-12l7 10q-11 19-44 14Z" x={90} y={70} />
      <g transform="translate(92 42) rotate(-18) scale(.86) translate(-493 -282)">
        <Head collar={false} />
      </g>
      <OpenBook centre={68} />
      <path fill="#102829" d="M116 64q-2 7-12 11l1 13q22 1 27-14Z" />
      <path
        fill="#f5e6bf"
        stroke="#ac8449"
        d="M89 84Q89 75 105 75L107 88Q89 91 89 84Z"
      />
      <path stroke="#b99963" d="M94 88v-3m5 4v-3" />
    </g>
  );
}

function Asleep() {
  return (
    <g>
      <Sky right />
      <Spark x={25} y={14} />
      <path
        fill="#102829"
        stroke="#e6cf9f"
        strokeWidth="2"
        d="M50 87Q65 21 125 21q53 0 55 48 0 18-23 18Z"
      />
      <g transform="translate(39 85)">
        <DeskBooks />
      </g>
      <g transform="translate(119 85)">
        <DeskBooks />
      </g>
      <path fill="#f5e6bf" d="M35 85q0-12 15-12h6l3 12Z" />
      <path stroke="#b99963" d="M42 82v3m6-3v3" />
      <CatCollar band="M71 38q16 24-10 34l7 6q28-7 16-47Z" x={71} y={80} />
      <g transform="translate(52 51) rotate(-30) translate(-493 -282)">
        <Head asleep collar={false} />
      </g>
      <Tail d="M173 55Q187 84 156 84h-44" />
    </g>
  );
}

const fur = "#102829";
const cream = "#f5e6bf";
const gold = "#ffdb8d";
const rust = "#d36e43";
const teal = "#488682";
const reverse = "translate(216) scale(-1 1)";

function Sky({ right = false }: { right?: boolean }) {
  return (
    <g transform={right ? reverse : undefined} fill={gold}>
      <path d="M18 8a16 16 0 1 0 16 24Q13 32 18 8ZM48 6q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10Z" />
      <circle cx="34" cy="13" r="2" />
    </g>
  );
}

function Spark({ x, y }: { x: number; y: number }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d="M0-10Q1-2 7 0Q1 2 0 10Q-1 2-7 0Q-1-2 0-10Z"
      fill={gold}
    />
  );
}

function Mitten({ x, y, angle = 0 }: { x: number; y: number; angle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path
        fill={cream}
        stroke="#ac8449"
        d="M-10 1Q-10-7 0-7T10 1Q10 7 0 7T-10 1Z"
      />
      <path stroke="#b99963" d="M-3 6V3M3 6V3" />
    </g>
  );
}

// Local desk surface is y=94. Keep the collar level when the head tilts.
function Facing({ tilt = 0, tail }: { tilt?: number; tail?: string }) {
  return (
    <>
      {tail && <Tail d={tail} />}
      <path
        fill={fur}
        stroke="#e6cf9f"
        strokeWidth="2"
        d="M-42 96q1-19 20-32l3-13h38l3 13q19 13 20 32Z"
      />
      <FrontBib />
      <FrontCollar />
      <g transform={`rotate(${tilt} 0 54)`}>
        <FrontPortrait />
      </g>
    </>
  );
}

// Only the head turns. The band follows the neck and the bell hangs vertically.
function Profile({
  tilt = 0,
  asleep = false,
}: {
  tilt?: number;
  asleep?: boolean;
}) {
  return (
    <>
      <CatCollar
        band={
          tilt > 0
            ? "M-10 55Q11 64 26 43L36 53Q17 73-12 67Z"
            : "M-10 56Q9 62 24 43L33 52Q19 73-12 67Z"
        }
        x={-5}
        y={72}
      />
      <g
        transform={`rotate(${tilt} 2 60) translate(0 40) scale(.9) translate(-493 -282)`}
      >
        <Head asleep={asleep} collar={false} />
      </g>
    </>
  );
}

// Keep each white tip and its foreleg in the same shoulder coordinates.
// The inner contour stops at the shoulder, leaving the limb continuous with the body.
type PawPose = "rest" | "push" | "lift" | "lean";
function Foreleg({ pose }: { pose: PawPose }) {
  const { leg, tip, toes } = {
    rest: {
      leg: "M11 76Q9 87-10 89L-11 102H6Q21 102 24 85",
      tip: "M-9 89Q-25 88-25 102H-7Q-6 95-9 89Z",
      toes: "M-19 98v4m6-4v4",
    },
    push: {
      leg: "M10 74Q6 80-12 78L-15 92Q14 102 23 84",
      tip: "M-11 78Q-28 70-29 82Q-30 90-14 93Q-10 88-11 78Z",
      toes: "M-27 82l4 1m-3 4 4 1",
    },
    lift: {
      leg: "M10 74Q3 82-14 74L-21 86Q6 102 23 83",
      tip: "M-13 74Q-26 61-31 71Q-34 79-20 87Q-13 83-13 74Z",
      toes: "M-30 72l3 2m-4 3 4 2",
    },
    lean: {
      leg: "M10 75Q4 81-13 80L-15 95Q13 99 22 84",
      tip: "M-12 80Q-30 79-30 89Q-30 96-14 95Q-9 91-12 80Z",
      toes: "M-25 90v4m5-3v4",
    },
  }[pose];
  return (
    <g>
      <path fill={fur} stroke="#e6cf9f" strokeWidth="1.5" d={leg} />
      <path fill={cream} stroke="#ac8449" d={tip} />
      <path stroke="#b99963" d={toes} />
    </g>
  );
}

function Sitting({
  pose,
  tilt = 0,
  tail,
  asleep = false,
}: {
  tilt?: number;
  tail: string;
  pose: PawPose;
  asleep?: boolean;
}) {
  return (
    <>
      <Tail d={tail} />
      <path
        fill={fur}
        stroke="#e6cf9f"
        strokeWidth="2"
        d="M-18 103Q-18 84-11 66L-7 54 18 46Q54 56 60 103Z"
      />
      <path
        fill={cream}
        d={
          pose === "rest"
            ? "M-10 63l21-4-3 19-3-3-5 10-4-5-4 3Z"
            : "M-10 63L11 59 7 78 1 82-8 80Z"
        }
      />
      <Profile tilt={tilt} asleep={asleep} />
      <Foreleg pose={pose} />
    </>
  );
}

function Volumes() {
  return (
    <g stroke={gold} strokeWidth="2">
      <path fill={teal} d="M0 0v-56h15V0Z" />
      <path fill={rust} d="M17 0v-45h15V0Z" />
      <path fill="#455879" d="M34 0v-50h16V0Z" />
      <path d="M4-46h7m10 10h7m10-6h8M4-8h7m10 0h7m10 0h8" />
    </g>
  );
}

function Bars() {
  return (
    <>
      <rect width="49" height="29" rx="2" fill={cream} />
      <path
        stroke={fur}
        strokeWidth="19"
        strokeLinecap="butt"
        strokeDasharray="3 2 2 3 5 3 1 3"
        d="M5 14h39"
      />
    </>
  );
}

// Barcode registration
function Phone() {
  return (
    <>
      <Sky />
      <Spark x={181} y={18} />
      <g transform="translate(116 8)">
        <Facing tilt={9} tail="M32 86C81 94 45 38 77 38q9 0 8 12" />
        <rect
          x="-64"
          y="35"
          width="37"
          height="59"
          rx="6"
          fill="#518580"
          stroke={gold}
          strokeWidth="3"
        />
        <circle cx="-54" cy="45" r="5" fill={fur} stroke={cream} />
        <path fill={gold} d="M-45 54l3 7 6 3-6 3-3 7-3-7-6-3 6-3Z" />
        <Mitten x={-25} y={80} angle={55} />
        <Mitten x={23} y={88} />
      </g>
    </>
  );
}

function Inspect() {
  return (
    <>
      <Sky />
      <Spark x={129} y={17} />
      <Tail d="M163 89C215 98 175 31 199 21" />
      <path
        fill={fur}
        stroke={cream}
        strokeWidth="2"
        d="M78 103Q88 43 145 43q32 0 33 60Z"
      />
      <path fill={cream} d="M86 94l15-14 14 12-6 10H86Z" />
      <CatCollar
        band="M89 74Q109 69 111 47L121 48Q120 75 94 83Z"
        x={99}
        y={85}
      />
      <g transform="translate(94 17) rotate(-28 2 60) translate(0 40) scale(.9) translate(-493 -282)">
        <Head collar={false} />
      </g>
      <path
        fill={fur}
        stroke="#e6cf9f"
        strokeWidth="1.5"
        d="M128 79Q121 91 101 91v12h34"
      />
      <path
        fill={cream}
        stroke="#ac8449"
        d="M103 91q-17-1-17 11h18Q105 96 103 91Z"
      />
      <path stroke="#b99963" d="M92 99v3m5-3v3" />
      <g transform="translate(6 69)">
        <Bars />
        <path stroke="#ee7a47" strokeWidth="4" d="M-4 15h57" />
      </g>
    </>
  );
}

function Delivery() {
  return (
    <g transform={reverse}>
      <Sky />
      <Spark x={197} y={27} />

      <g transform="translate(32 55) scale(.8 .72)">
        <DeskBooks />
        <path fill="#536d94" d="M-6 35h70v16H-6Z" />
        <path fill={cream} d="M-3 39h65v8H-3Z" />
      </g>
      <path fill={gold} d="M15 90h81v5H15Z" />
      <circle cx="23" cy="98" r="5" fill={rust} />
      <circle cx="76" cy="98" r="5" fill={rust} />
      <g transform="translate(111)">
        <Sitting tilt={6} tail="M48 95C91 95 62 51 86 57" pose="push" />
      </g>
    </g>
  );
}

// Manual registration
function Inkwell() {
  return (
    <>
      <Sky />
      <Spark x={180} y={23} />

      <path fill={gold} d="M57 79Q54 32 86 13l-2 24-9 6 7-1Q79 56 57 79Z" />
      <path fill="none" stroke="#b7653c" strokeWidth="2.4" d="M53 81l25-52" />
      <path
        fill="#456682"
        stroke={gold}
        strokeWidth="2"
        d="M38 71h29v8l8 7v15H30V86l8-7Z"
      />
      <path stroke={gold} strokeWidth="4" d="M35 71h35M44 91h17" />
      <g transform="translate(119)">
        <Sitting tilt={7} tail="M47 90Q74 89 73 65T84 39" pose="rest" />
      </g>
    </>
  );
}

function Pencil() {
  return (
    <g transform={reverse}>
      <Sky />
      <Spark x={185} y={17} />
      <g transform="translate(122 8)">
        <Facing tilt={-10} tail="M32 85Q63 90 63 67t17-20" />
      </g>
      <path fill={rust} d="M20 70h70l18 27v5H8v-5Z" />
      <path
        fill="#fff0cc"
        stroke="#ca9250"
        strokeWidth="1.5"
        d="M21 69h68l14 28H11Z"
      />
      <path stroke={teal} strokeWidth="2" d="M31 76h27m-30 6h14" />
      <path stroke={fur} strokeWidth="3.5" d="M16 74h9m-12 8h9m-12 8h9" />
      <g transform="translate(26 92) rotate(-6) scale(.86)">
        <path
          fill="#f6b940"
          stroke="#a15525"
          strokeWidth="1.5"
          d="M0 0 15-6h69V6H15Z"
        />
        <path fill="#ffdda5" d="M2 0l13-5V5Z" />
        <path fill={fur} d="M0 0 7-3v6Z" />
        <path stroke="#b16425" strokeWidth="2" d="M16 0h55" />
        <path fill={rust} d="M75-6h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-9Z" />
        <path fill={teal} d="M70-6h5V6h-5Z" />
      </g>
      <path
        fill={fur}
        stroke="#e6cf9f"
        strokeWidth="1.5"
        d="M99 76Q94 76 88 80L92 89Q104 90 109 83"
      />
      <Mitten x={89} y={83} />
      <Mitten x={143} y={96} />
    </g>
  );
}

function Shelve() {
  return (
    <>
      <Sky />
      <Spark x={201} y={25} />

      <g transform="translate(24 102)">
        <Volumes />
      </g>
      <g transform="translate(77 102) rotate(6)">
        <path fill={gold} d="M0 0v-40h17V0Z" />
        <path fill={rust} d="M3-35h11v12H3ZM3-9h11v3H3Z" />
      </g>
      <g transform="translate(120)">
        <Sitting tilt={-8} tail="M53 87Q80 95 75 61q0-18-15-14" pose="push" />
      </g>
    </>
  );
}

// Reading records
function ChooseBook() {
  return (
    <g transform={reverse}>
      <Sky />
      <Spark x={200} y={20} />

      <g transform="translate(36 102) scale(1 .8)">
        <Volumes />
      </g>
      <g transform="translate(110)">
        <Sitting tilt={-4} tail="M43 87C95 99 63 40 90 45" pose="lean" />
      </g>
    </g>
  );
}

function Journal() {
  return (
    <>
      <Sky />
      <Spark x={163} y={18} />
      <g transform="translate(97 8)">
        <Facing tail="M30 83q46 2 55-34" />
      </g>
      <OpenBook centre={97} compact />
      <Mitten x={73} y={87} />
      <Mitten x={121} y={87} />
    </>
  );
}

function Stargaze() {
  return (
    <g transform={reverse}>
      <g transform="translate(113)">
        <Sitting
          tilt={14}
          pose="rest"
          asleep
          tail="M47 91C87 103 93 58 77 56"
        />
      </g>
      <path
        fill="none"
        stroke={teal}
        strokeWidth="2"
        d="M11 47L30 22 50 38 69 14"
      />
      {[
        [11, 47],
        [30, 22],
        [50, 38],
        [69, 14],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={`translate(${x} ${y})`}
          fill={gold}
          d="M0-11l3 7 8 1-6 6 2 7-7-4-7 4 2-7-6-6 8-1Z"
        />
      ))}
      <g transform="translate(14 67)">
        <DeskBooks />
      </g>
      <Spark x={191} y={24} />
    </g>
  );
}

// Lists and favourites
function IndexCards() {
  return (
    <>
      <Sky />
      <Spark x={194} y={16} />
      <rect x="11" y="60" width="102" height="42" rx="3" fill="#8b442b" />
      <rect
        x="20"
        y="46"
        width="76"
        height="40"
        rx="2"
        fill={teal}
        stroke={gold}
        strokeWidth="1.5"
      />
      <rect
        x="24"
        y="52"
        width="75"
        height="36"
        rx="2"
        fill="#ffefca"
        stroke="#b58545"
        strokeWidth="1.5"
      />
      <path stroke="#a6603c" strokeWidth="2.5" d="M32 59h26m-26 6h49" />
      <rect x="11" y="72" width="102" height="30" rx="2" fill="#b65b39" />
      <path stroke={gold} strokeWidth="3" d="M11 72h102" />
      <rect
        x="44"
        y="80"
        width="36"
        height="13"
        rx="1"
        fill={cream}
        stroke="#8a4026"
        strokeWidth="2"
      />
      <path stroke="#af7140" strokeWidth="2" d="M52 86h20" />
      <g transform="translate(133)">
        <Sitting tilt={-12} tail="M45 96Q74 95 67 72T65 51" pose="lift" />
      </g>
    </>
  );
}

function Heart() {
  return (
    <>
      <Sky />
      <Spark x={178} y={14} />
      <g transform="translate(21 67)">
        <DeskBooks />
      </g>
      <path
        fill="#cd5c41"
        stroke={gold}
        strokeWidth="2"
        d="M64 67C51 58 40 52 40 41C40 28 55 23 64 35C73 23 90 28 90 41Q90 52 64 67Z"
      />
      <g transform="translate(118)">
        <Sitting
          tilt={-11}
          asleep
          tail="M46 91C91 102 64 32 88 47"
          pose="rest"
        />
      </g>
    </>
  );
}

function Sort() {
  return (
    <g transform={reverse}>
      <Sky />
      <g transform="translate(112 7)">
        <Facing tilt={-11} />
      </g>
      <g transform="translate(10 79) scale(.91 .66)">
        <DeskBooks />
        <g transform="translate(11 -18)">
          <path fill={teal} d="M-7 0h69a9 9 0 0 1 0 18H-7Z" />
          <path fill={cream} d="M-5 5h67a4 4 0 0 1 0 8H-5Z" />
        </g>
      </g>
      <g transform="translate(134 80) scale(1 .63)">
        <DeskBooks />
      </g>
      <path
        fill={fur}
        stroke="#e6cf9f"
        strokeWidth="1.5"
        d="M90 77Q87 77 83 73L72 74Q73 93 95 91"
      />
      <Mitten x={77} y={74} angle={17} />
      <Mitten x={137} y={83} />
    </g>
  );
}

// Ten favourite books
function Prize() {
  return (
    <>
      <Sky right />
      <g transform="translate(216) scale(-1 1)">
        <g transform="translate(30 102) scale(.85)">
          <Volumes />
        </g>
        <path
          fill="#924621"
          stroke={gold}
          strokeWidth="3"
          d="M75 101V36h17v65Z"
        />
        <path stroke={gold} strokeWidth="3" d="M79 44h9m-9 47h9" />
        <Spark x={83} y={18} />
        <g transform="translate(121)">
          <Sitting tilt={10} tail="M49 92C100 95 71 28 56 48" pose="lift" />
        </g>
      </g>
    </>
  );
}

function Count() {
  return (
    <>
      <Sky />
      <Spark x={177} y={19} />
      <g transform="translate(108 4)">
        <Facing tilt={-5} />
      </g>
      <g transform="translate(14 102)">
        {[54, 43, 49, 26, 18, 19, 28, 54, 47, 57].map((h, i) => (
          <g key={i} transform={`translate(${i * 19} ${-h})`}>
            <rect
              width="17"
              height={h}
              rx="2"
              fill={[teal, rust, "#515677", "#b58640", "#90465a"][i % 5]}
            />
            <path stroke={gold} strokeWidth="3" d={`M4 7h9M4 ${h - 7}h9`} />
          </g>
        ))}
      </g>
      <Mitten x={81} y={76} />
      <Mitten x={135} y={74} />
    </>
  );
}

function Photographer() {
  return (
    <>
      <Sky />
      <Spark x={181} y={16} />
      <g transform="translate(124 8)">
        <Facing tilt={-9} tail="M29 90C72 94 48 40 71 44q12 3 5 17" />
      </g>
      <path
        fill={fur}
        stroke="#e6cf9f"
        strokeWidth="1.7"
        d="M102 77Q93 76 83 57L70 60Q77 91 108 92"
      />
      <g transform="translate(21 102)">
        <rect x="47" y="-39" width="14" height="6" rx="2" fill={rust} />
        <path
          fill="#375875"
          stroke={gold}
          strokeWidth="2.5"
          d="M0-33h16l6-9h18l6 9h23V-1H0Z"
        />
        <path fill={teal} d="M2-25h65v20H2Z" />
        <circle
          cx="32"
          cy="-18"
          r="15"
          stroke={cream}
          strokeWidth="3"
          fill={fur}
        />
        <circle cx="28" cy="-22" r="4.5" fill="#88bdb4" />
        <path stroke={gold} strokeWidth="4" d="M7-28h7" />
      </g>
      <Mitten x={75} y={57} />
      <Mitten x={147} y={96} />
      <Spark x={12} y={56} />
    </>
  );
}

type Example = Guide["sections"][number]["example"];

const scenes = {
  search: Peek,
  detail: Reading,
  status: Asleep,
  camera: Phone,
  scan: Inspect,
  bulk: Delivery,
  manual: Inkwell,
  title: Pencil,
  manualShelf: Shelve,
  shelf: ChooseBook,
  edit: Journal,
  save: Stargaze,
  newList: IndexCards,
  favorites: Heart,
  remove: Sort,
  pick: Prize,
  collection: Count,
  share: Photographer,
} satisfies Record<Example, () => React.JSX.Element>;

export default function ExampleScene({ example }: { example: Example }) {
  const Scene = scenes[example];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 216 106"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Scene />
      <path fill="#d6a355" d="M0 102h216v4H0Z" />
    </svg>
  );
}
