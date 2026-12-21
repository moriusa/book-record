import type { Ref } from "react";
import {
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Tail,
} from "@/components/ui/BookshopCat";

export const CARD_TITLE = "名刺代わりの本10選";
export const SIZE = 10;
export const bindings = ["#31584e", "#90462f", "#394c68", "#785433", "#673955"];

// The live links and exported artwork share this square, in 1000-unit coordinates.
export function slot(index: number) {
  return {
    x: 62 + (index % 5) * 180,
    y: 284 + Math.floor(index / 5) * 308,
    width: 156,
    height: 234,
  };
}

const gold = "#ebbe75";
const light = "#ffdf99";

function Glint({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <path
      fill={light}
      transform={`translate(${x} ${y}) scale(${r / 10})`}
      d="M0-12Q2-2 10 0 2 2 0 12-2 2-10 0-2-2 0-12"
    />
  );
}

function Moonrise() {
  return (
    <g transform="translate(55 40)">
      <path fill={light} d="M119 33a45 45 0 1 0 33 65Q99 89 119 33" />
      <Glint x={144} y={57} r={12} />
      <Glint x={57} y={40} r={7} />
      <Glint x={211} y={88} r={8} />
      <path
        fill="none"
        stroke={gold}
        strokeWidth="2"
        strokeDasharray="1 8"
        d="M40 115Q60 23 123 21T212 116"
      />
      <path fill="#487269" d="M16 165 76 123 103 142 151 109 219 165Z" />
      <path
        fill="#97a483"
        d="M118 132 151 109 180 133 151 120 146 126 140 123Z"
      />
      <path
        fill="#0a2625"
        stroke={gold}
        strokeWidth="2"
        d="M9 173 34 154H21L40 129H31L49 91 68 129H59L77 154H65L88 173ZM165 173 184 156H176L192 134H185L200 109 214 134H208L222 156H215L234 173Z"
      />
      <path fill="#0c3533" d="M71 165H179L151 193H94Z" />
      <path
        fill="none"
        stroke={gold}
        strokeWidth="3"
        d="M13 174h88m26 0h94m-124-9h36m-27 17h28m-23 8h11"
      />
      <path
        fill="#b75834"
        stroke={gold}
        strokeWidth="2"
        d="M85 158v-18l13-11 13 11v18Z"
      />
      <path
        fill={light}
        d="M94 144h8v9h-8ZM77 141l21-20 21 20h-8l-13-12-13 12Z"
      />
    </g>
  );
}

function Keeper({ complete }: { complete: boolean }) {
  return (
    <g transform="translate(824 48) scale(1.55)">
      <Tail d="M30 96C67 97 42 43 64 43Q76 44 70 56" />
      <path
        fill="#102829"
        stroke="#ecd49d"
        strokeWidth="1.6"
        d="M-39 102Q-38 80-22 66L-18 54H18L22 66Q38 80 39 102Z"
      />
      <FrontBib />
      <FrontCollar />
      <g transform={complete ? "rotate(5 0 56)" : "rotate(-9 0 56)"}>
        <FrontPortrait smiling={complete} />
      </g>
      <path
        stroke={gold}
        strokeWidth="1.6"
        fill="#a6482d"
        d="M-69 92H68v18H-69a9 9 0 0 1 0-18Z"
      />
      <path fill="#ffebbd" d="M-66 96H66v10H-66a5 5 0 0 1 0-10Z" />
      <path stroke="#ca9759" d="M-61 101H62" />
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={`translate(${side * 24} 93)`}
          stroke="#b99963"
          strokeWidth="1.2"
        >
          <path fill="#f5e6bf" d="M-10 0C-10-15 10-15 10 0Q10 6 0 6T-10 0Z" />
          <path d="M-3 5V1M3 5V1" />
        </g>
      ))}
      <path
        fill="#bd5832"
        stroke="#f3c274"
        d="M-9 105H9L13 129 0 122-13 129Z"
      />
      <circle cy="101" r="13" fill="#99532d" stroke={light} strokeWidth="2" />
      <path
        fill={light}
        d="M0 91 3 98 10 98 5 103 6 110 0 106-6 110-5 103-10 98-3 98Z"
      />
      <Glint x={-61} y={39} r={7} />
      <Glint x={46} y={17} r={5} />
    </g>
  );
}

function Sprig() {
  return (
    <>
      <path fill="none" stroke={gold} strokeWidth="2" d="M0 0Q41-2 106-37" />
      <path
        fill={gold}
        d="M13-2Q19-19 39-22 30-6 13-2M26-5Q39-2 54 5 36 12 26-5M49-13Q53-32 72-37 66-20 49-13M63-18Q83-20 91-9 76-6 63-18M88-29Q99-50 122-46 111-33 88-29"
      />
    </>
  );
}

export function TenPlate({
  plateRef,
  complete,
}: {
  plateRef: Ref<SVGSVGElement>;
  complete: boolean;
}) {
  return (
    <svg
      ref={plateRef}
      width="1000"
      height="1000"
      viewBox="0 0 1000 1000"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="1000" height="1000" fill="#0c3936" />
      <path
        fill="none"
        stroke={gold}
        strokeWidth="3"
        d="M16 16H984V984H16ZM29 72Q72 72 72 29H928Q928 72 971 72V928Q928 928 928 971H72Q72 928 29 928Z"
      />
      {[42, 958].flatMap((x) =>
        [42, 958].map((y) => <Glint key={x + "-" + y} x={x} y={y} r={11} />),
      )}
      <Moonrise />
      <Keeper complete={complete} />
      <g
        fontFamily="'Noto Serif JP', 'Yu Mincho', 'Hiragino Mincho ProN', serif"
        fontWeight="600"
        textAnchor="middle"
        fill="#fff4d9"
      >
        <text x="500" y="111" fontSize="44" letterSpacing="5">
          名刺代わりの
        </text>
        <text x="373" y="216" fontSize="80">
          本
        </text>
        <text
          x="500"
          y="218"
          fontFamily="Georgia,serif"
          fontWeight="400"
          fontSize="126"
          fill={light}
        >
          10
        </text>
        <text x="627" y="216" fontSize="80">
          選
        </text>
        <text x="500" y="935" fontSize="42" letterSpacing="7" fill={light}>
          つみほん
        </text>
      </g>
      <path
        stroke={gold}
        strokeWidth="2"
        d="M374 251H481M519 251H626M93 919H213M787 919H907"
      />
      <Glint x={500} y={251} r={10} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${500 + s * 128} 936) scale(${s} 1)`}>
          <Sprig />
        </g>
      ))}
      {[0, 1].map((row) => (
        <g
          key={row}
          transform={`translate(0 ${slot(row * 5).y + slot(0).height})`}
        >
          <path fill="#062421" d="M47 0H953L925 35H75Z" />
          <path
            fill="#8b492f"
            stroke={gold}
            strokeWidth="2"
            d="M42 1H958L950 15H50Z"
          />
          <path stroke="#f5d796" strokeWidth="4" d="M44 1H956" />
          <path stroke="#bc8950" strokeWidth="2" d="M67 21H933" />
        </g>
      ))}
    </svg>
  );
}
