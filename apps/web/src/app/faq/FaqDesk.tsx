import {
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Tail,
} from "@/components/ui/BookshopCat";
import styles from "./faq.module.css";

function Clerk() {
  return (
    <g transform="translate(207 44) scale(1.43)">
      <Tail d="M31 90C83 106 47 37 87 45q12 3 7 16" />
      <path
        fill="#102829"
        stroke="#e6cf9f"
        strokeWidth="1.8"
        d="M-43 97Q-42 77-22 65l3-12h38l3 12q20 12 21 32Z"
      />
      <FrontBib />
      <FrontCollar />
      <g className={styles.portrait}>
        <FrontPortrait />
      </g>
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={`translate(0 95) scale(${side} 1)`}
          stroke="#b99963"
        >
          <path fill="#f5e6bf" d="M12 0q0-11 11-11T34 0q0 6-11 6T12 0Z" />
          <path d="M19 5V1m7 4V1" />
        </g>
      ))}
    </g>
  );
}

function DeskBell() {
  return (
    <g transform="translate(105 179)">
      <path stroke="#ecba6e" strokeWidth="4" d="M0-29v-9m-6 0H6" />
      <path
        fill="#d39147"
        stroke="#ffdc87"
        strokeWidth="2"
        d="M-25-9a25 22 0 0 1 50 0Z"
      />
      <path fill="#ffdb85" d="M-24-10Q-21-37 5-29Q14-24 14-10Z" />
      <path stroke="#fff4c2" strokeWidth="4" fill="none" d="M-16-15q2-6 8-8" />
      <path
        fill="#884027"
        stroke="#ffdb85"
        strokeWidth="1.6"
        d="M-27-6h54l3 6h-60Z"
      />
      <path
        stroke="#ffdc87"
        strokeWidth="2.5"
        d="M-31-21l-7-4m12-5-5-7m14 2-2-7"
      />
    </g>
  );
}

export default function FaqDesk() {
  return (
    <svg
      className={styles.desk}
      viewBox="0 0 416 208"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill="#17374c"
        stroke="#d6ae70"
        strokeWidth="2"
        d="M76 181v-32a131 131 0 1 1 262 0v32Z"
      />
      <path
        fill="none"
        stroke="#6d918b"
        d="M83 180v-31a124 124 0 1 1 248 0v31"
      />
      <path fill="#34665f" d="M83 139q43-53 110-11l42 24q52-52 96-16v44H83Z" />
      <path
        fill="#102d36"
        d="M83 154l34-26 24 15 22-19 25 22h65l22-20 24 19 17-15 15 12v38H83Z"
      />
      <path
        stroke="#efc073"
        strokeWidth="4"
        d="M131 149v5m9-5v5m134-10v6m8-6v6m19-2v6m21-8v6"
      />
      <g fill="#ffdc92">
        <path d="M129 67a16 16 0 1 0 18 23Q126 90 129 67Z" />
        <path d="M64 55q1 10 9 12-8 2-9 12-1-10-9-12 8-2 9-12ZM205 27l4 8-4 8-4-8Z" />
        <circle cx="106" cy="107" r="2.5" />
        <circle cx="172" cy="43" r="2" />
        <circle cx="244" cy="44" r="2.5" />
        <circle cx="280" cy="109" r="2" />
        <g className={styles.wideOnly}>
          <circle cx="40" cy="104" r="2.5" />
          <circle cx="381" cy="53" r="2" />
          <path d="M362 70l3 9 6 2-6 3-3 8-3-8-6-3 6-2Z" />
        </g>
      </g>
      <g className={styles.questionMark}>
        <path
          fill="#ffedbf"
          stroke="#d3a45e"
          strokeWidth="2"
          d="M279 71a33 30 0 1 1 14 12l-20 6Z"
        />
        <path
          fill="none"
          stroke="#954527"
          strokeWidth="5"
          d="M299 47c0-12 18-12 18-1 0 8-10 7-10 15"
        />
        <circle cx="307" cy="70" r="3" />
      </g>
      <g className={styles.wideOnly} stroke="#dfb778" strokeWidth="1.6">
        <path fill="#8f432c" d="M342 179v-71h19v71Z" />
        <path fill="#40766a" d="M361 179v-59h17v59Z" />
        <path fill="#67435a" d="M378 175l13-61 16 4-13 61Z" />
        <path
          strokeWidth="3"
          d="M347 119h9m-9 47h9m9-38h9m-9 40h9m19-44 9 2m-18 38 9 2"
        />
      </g>
      <g className={styles.counter}>
        <path
          fill="#985033"
          stroke="#f1c27a"
          strokeWidth="2"
          d="M13 180h397v9H13Z"
        />
        <path stroke="#cfa96b" d="M30 194h363" />
      </g>
      <Clerk />
      <DeskBell />
    </svg>
  );
}
