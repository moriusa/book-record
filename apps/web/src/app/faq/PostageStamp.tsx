import { CatCollar, Head, Paw, Tail } from "@/components/ui/BookshopCat";
import styles from "./faq.module.css";

// The four rows of semicircles cut into the paper, clear of the artwork.
const edge = (dx: number, dy: number, count: number) =>
  `l${dx * 0.25} ${dy * 0.25} ` +
  `a2.5 2.5 0 0 0 ${dx * 0.5} ${dy * 0.5} l${dx * 0.5} ${dy * 0.5} `.repeat(
    count - 1,
  ) +
  `a2.5 2.5 0 0 0 ${dx * 0.5} ${dy * 0.5} l${dx * 0.25} ${dy * 0.25} `;
const paper = `M0 0${edge(10, 0, 26)}${edge(0, 10, 20)}${edge(-10, 0, 26)}${edge(0, -10, 20)}Z`;

function Postbox() {
  return (
    <g transform="translate(44 0)">
      <path fill="#71392e" d="M3 92h53v77H3Z" />
      <path fill="#c25436" d="M6 98h44v68H6Z" />
      <path fill="#e47648" d="M2 93q1-12 27-12t28 12Z" />
      <path fill="#973f2e" d="M0 92h59v6H0Z" />
      <path
        fill="#461f20"
        stroke="#f7b277"
        strokeWidth="1.5"
        d="M10 106h37v8H10Z"
      />
      <path
        stroke="#ffefce"
        strokeWidth="3.5"
        d="M20 124h17m-17 6h17m-8.5 1v12"
      />
      <path fill="#f5d3a4" d="M18 150h22v10H18Z" />
      <path fill="#873a2c" d="M1 166h57v8H1Z" />
    </g>
  );
}

function PostCat() {
  return (
    <g transform="translate(154 92)">
      <Tail d="M39 73Q74 82 72 56C71 39 59 44 62 52" />
      <path
        fill="#102829"
        stroke="#ebd09a"
        strokeWidth="1.6"
        d="M-14 82q-4-3 1-10l-1-19q-4-13 5-27l2-12h27Q24 27 37 39q12 11 12 28 0 15-16 15Z"
      />
      <path fill="#f5e6bf" d="M-10 26l22-4-5 23-4-4-7 16-4-9-3 2Z" />
      <path
        fill="none"
        stroke="#c9af7b"
        strokeWidth="1.4"
        d="M9 55v21m23-21q-16 4-12 21"
      />
      <g transform="translate(-19 82)">
        <Paw />
      </g>
      <g transform="translate(3 82)">
        <Paw />
      </g>
      <CatCollar band="M-10 15Q8 22 21 11l7 11Q12 33-12 26Z" x={-6} y={31} />
      <g transform="rotate(12) scale(.88) translate(-493 -282)">
        <Head collar={false} />
      </g>
    </g>
  );
}

export default function PostageStamp() {
  return (
    <svg
      className={styles.stamp}
      aria-hidden="true"
      viewBox="0 0 260 200"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paper} fill="#fffdf5" stroke="#c9b890" />
      <path fill="#123c40" d="M10 10h240v180H10Z" />
      <path
        fill="#2c5758"
        d="M11 134q40-43 81-10 27-25 71-4 41-33 86-6v62H11Z"
      />
      <path
        fill="#0c2e32"
        d="M11 149l22-18 26 20 36-8 21-15 17 13 58-7 20-18 18 14 20-9v59H11Z"
      />
      <path
        stroke="#f9cc77"
        strokeWidth="3"
        d="M28 149v5m8-5v5m75-10v5m8-5v5"
      />
      <path stroke="#f0c175" strokeWidth="2" d="M16 175h228" />
      <path fill="none" stroke="#deba77" d="M16 16h228v168H16Z" />
      <g fill="#ffdc8b">
        <path d="M46 31a17 17 0 1 0 20 23Q43 54 46 31ZM211 43q1 8 7 10-6 2-7 10-1-8-7-10 6-2 7-10ZM33 79l4 8-4 7-4-7ZM171 24l3 7-3 7-3-7Z" />
        <circle cx="80" cy="37" r="2" />
        <circle cx="195" cy="86" r="2" />
        <circle cx="231" cy="69" r="2" />
      </g>
      <Postbox />
      <PostCat />
      <g className={styles.airmail}>
        <g transform="translate(110 48) rotate(-16)">
          <path stroke="#edbc6f" strokeWidth="2" d="M-39 0h9m-13 7h12" />
          <path
            fill="#fff4d6"
            stroke="#e4b06c"
            strokeWidth="1.6"
            d="M-24-15h48v30h-48Z"
          />
          <path fill="#f0cc91" d="M-23 14 0-3l23 17Z" />
          <path
            fill="#fff7dd"
            stroke="#c18c54"
            strokeWidth="1.5"
            d="M-24-15 0 4l24-19Z"
          />
          <circle cy="4" r="6.5" fill="#b24b30" />
          <path
            fill="#ffe79e"
            d="M0-1l1.5 3.5L5 4 1.5 5.5 0 9l-1.5-3.5L-5 4l3.5-1.5Z"
          />
        </g>
      </g>
      <g
        className={styles.postmark}
        transform="translate(-49 130) rotate(-12)"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle r="36" />
        <circle r="31" strokeWidth="1" />
        <path d="M-19-5Q-9-7 0-1 9-7 19-5V13Q9 11 0 17-9 11-19 13ZM0-1V17" />
        <path
          fill="currentColor"
          stroke="none"
          d="M0-24Q1-15 8-14 1-13 0-5-1-13-8-14-1-15 0-24Z"
        />
        {[-9, 0, 9].map((y) => (
          <path
            key={y}
            transform={`translate(0 ${y})`}
            d="M-101 0q7-5 14 0t14 0t14 0t14 0M45 0q7-5 14 0t14 0"
          />
        ))}
      </g>
    </svg>
  );
}
