import {
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Tail,
} from "@/components/ui/BookshopCat";
import styles from "./contact.module.css";

function Letter() {
  return (
    <g stroke="#ad7341" strokeWidth="1.6">
      <path fill="#f6dda8" d="M80 149h160v87H80Z" />
      <path fill="#fff0cb" d="M80 236l74-51q6-4 12 0l74 51Z" />
      <path fill="#fff8df" d="M80 149l73 50q7 5 14 0l73-50Z" />
      <g transform="translate(160 198)">
        <circle r="18" fill="#aa432f" stroke="#853a25" />
        <circle r="14" fill="#c65a39" stroke="#f3985e" />
        <path
          fill="#ffd990"
          stroke="none"
          d="M0-12Q1-2 10 0 1 2 0 12-1 2-10 0-1-2 0-12Z"
        />
      </g>
    </g>
  );
}

function Messenger() {
  return (
    <>
      <g transform="translate(160 32) scale(1.3)">
        <Tail d="M42 120Q84 124 79 82C75 53 99 53 98 70" />
        <path
          fill="#102829"
          stroke="#eed19a"
          strokeWidth="1.6"
          d="M-41 98Q-40 79-22 64L-18 50H18L22 64Q40 79 41 98Z"
        />
        <FrontBib />
        <FrontCollar />
        <g className={styles.portrait}>
          <FrontPortrait />
        </g>
      </g>
      <Letter />
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={`translate(${160 + side * 36} 149)`}
          stroke="#af8251"
          strokeWidth="1.5"
        >
          <path fill="#f5e6bf" d="M-15 1Q-15-13 0-13T15 1Q15 11 0 11T-15 1Z" />
          <path d="M-5 10V5m10 5V5" />
        </g>
      ))}
    </>
  );
}

export default function LetterCat() {
  return (
    <svg
      className={styles.art}
      aria-hidden="true"
      viewBox="0 0 320 260"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill="#19384e"
        stroke="#e2b874"
        strokeWidth="2"
        d="M47 236v-110a113 113 0 1 1 226 0v110Z"
      />
      <path
        stroke="#73928b"
        fill="none"
        d="M54 230v-104a106 106 0 1 1 212 0v104"
      />
      <path fill="#35605f" d="M54 140q26-24 71-12h75q37-23 66 7v101H54Z" />
      <path fill="#0e3035" d="M54 164l31-22 26 21h86l47-11 22 17v67H54Z" />
      <path stroke="#ffca73" strokeWidth="4" d="M64 170v5m7-5v5" />
      <g fill="#ffda88">
        <path d="M97 58a15 15 0 1 0 16 21Q92 78 97 58Z" />
        <path
          className={styles.star}
          d="M225 66Q226 79 236 82Q226 84 225 98Q224 84 214 82Q224 79 225 66Z"
        />
        <path d="M160 28l5 11-5 10-5-10ZM30 111l5 10-5 9-5-9ZM290 64l4 9-4 9-4-9Z" />
        <circle cx="214" cy="51" r="2" />
        <circle cx="238" cy="113" r="2.5" />
        <circle cx="82" cy="108" r="2" />
        <circle cx="41" cy="82" r="2.5" />
      </g>
      <Messenger />
      <path stroke="#e9bc73" strokeWidth="2" d="M21 237h278M39 244h242" />
    </svg>
  );
}
