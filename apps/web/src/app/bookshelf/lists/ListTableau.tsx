import type { ReactNode } from "react";
import styles from "./ListTableau.module.css";

export function PopUpBook({ motif }: { motif: ReactNode }) {
  return (
    <svg
      className={styles.story}
      viewBox="0 0 200 206"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path
        d="M99 132Q-18 49 100 12q118 37 1 120"
        stroke="#eabd74"
        strokeDasharray="1 6"
      />
      <g
        transform="translate(46 14) scale(1.08)"
        color="#ffda8c"
        stroke="currentColor"
        strokeWidth="2"
      >
        {motif}
      </g>
      <path
        fill="#ffdf96"
        d="M100 3q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10M27 31l3 8 6 2-6 2-3 8-3-8-6-2 6-2ZM171 23l3 8 6 2-6 2-3 8-3-8-6-2 6-2Z"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(100 0) scale(${side} 1)`}>
          <path
            stroke="#edc783"
            strokeWidth="2"
            d="M0 162Q-35 139-67 73M-37 122q-22-15-46-11M-27 135q-7-14-4-27"
          />
          <path
            fill="#dca85c"
            d="M-63 82Q-78 75-76 57q17 9 13 25M-54 99q-18-4-24-19 16 1 24 19M-52 100q-8-16-1-26 11 12 1 26M-37 120q-8-14-4-28 12 11 4 28M-29 119q-3-19 10-24 4 14-10 24M-57 113q-16-13-33-2 14 11 33 2M-40 121q-18-8-29 2 17 10 29-2M-17 146q-9-17-1-29 11 12 1 29"
          />
          <path
            fill="#8d4430"
            stroke="#f0bf76"
            strokeWidth="2"
            d="M0 169q-40-26-93-15l13 29q45-3 80 16"
          />
          <path fill="#ffe6b5" d="M0 165q-24-22-86-21l13 34q49 0 73 18" />
          <path
            stroke="#bc894e"
            strokeWidth="1.5"
            d="M0 187q-24-16-76-19M0 180q-27-20-79-21"
          />
          <path
            fill="#fff1cc"
            stroke="#d4a569"
            d="M0 176q-28-23-81-23l11-22q47 3 70 31Z"
          />
        </g>
      ))}
      <path stroke="#d4a569" strokeWidth="2" d="M100 163v33" />
    </svg>
  );
}
