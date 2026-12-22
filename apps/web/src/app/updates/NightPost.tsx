import {
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Tail,
} from "@/components/ui/BookshopCat";
import styles from "./updates.module.css";

export function Courier() {
  return (
    <g
      transform="translate(171 55) scale(1.48)"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Tail length={102.2} d="M31 113C82 122 55 62 78 62c10 0 11 10 6 14" />
      <path
        fill="#102829"
        stroke="#e6cf9f"
        strokeWidth="1.4"
        d="M-40 118Q-42 79-23 65l4-13h38l4 13q20 13 17 53Z"
      />
      <g transform="translate(0 5)">
        <FrontBib />
      </g>
      <FrontCollar />
      <g className={styles.portrait}>
        <g transform="rotate(-9 0 54)">
          <FrontPortrait />
        </g>
      </g>
      <g stroke="#c08b4c">
        <path fill="#f5dfaa" d="M-47 84h94v43h-94Z" />
        <path fill="#f9ebc9" d="m-47 127 47-30 47 30Z" />
        <path fill="#fff3d5" d="m-47 84 47 26 47-26Z" />
        <circle cy="108" r="8" fill="#af452e" stroke="#8b3e27" />
        <path
          fill="#ffdd90"
          stroke="none"
          d="M0 102q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6Z"
        />
      </g>
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={`scale(${side} 1) translate(-4 0)`}
          stroke="#ab834c"
        >
          <path fill="#f5e6bf" d="M20 86c0-16 21-16 21 0q0 6-10 6t-11-6Z" />
          <path d="M27 91v-4m7 4v-4" />
        </g>
      ))}
    </g>
  );
}

function Sky() {
  return (
    <>
      <g fill="#ffdb90">
        <path d="M63 40q1 8 7 9-6 1-7 9-1-8-7-9 6-1 7-9Zm161 26q1 6 5 7-4 1-5 7-1-6-5-7 4-1 5-7Zm67 28q2 10 9 11-7 1-9 11-2-10-9-11 7-1 9-11Z" />
        <circle cx="35" cy="92" r="1.8" />
        <circle cx="86" cy="100" r="1.4" />
        <circle cx="160" cy="35" r="1.5" />
        <circle cx="192" cy="86" r="2" />
        <circle cx="312" cy="55" r="1.5" />
        <circle cx="263" cy="132" r="1.2" />
      </g>
      <path fill="#245950" d="M0 97q59 8 135 67 65-44 169 47l46 29H0Z" />
      <path fill="#397365" d="m0 120 81 55 50-17 69 41 62-22 56 63H0Z" />
      <path fill="#1c4b43" d="M0 198q141-69 350 42H0Z" />
      <g fill="#092b2a">
        <path d="M0 178q97 12 132 33 146-19 218 29H0Z" />
        {[
          [24, 98, 1.35],
          [54, 134, 1],
          [80, 155, 0.8],
          [258, 165, 0.7],
          [280, 150, 0.9],
          [303, 183, 0.6],
        ].map(([x, y, scale]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${scale})`}
            d="M0 0 14 37l-6-2 13 29-9-3 16 32h-56l16-32-9 3 13-29-6 2Z"
          />
        ))}
      </g>
    </>
  );
}

function ClockTown() {
  return (
    <g>
      <path fill="#f9cf7f" d="M115 35a29 29 0 1 0 30 38 27 27 0 0 1-30-38Z" />
      <path fill="#ffd996" d="m126 40 2 7 6 2-6 2-2 7-2-7-6-2 6-2Z" />
      <path stroke="#e5b76d" strokeWidth="2" d="M157 76v26" />
      <path fill="#e6af5f" d="M157 75h20l-5 4 5 4h-20Z" />
      <path fill="#e1b773" d="M137 134h40v86h-40Z" />
      <path fill="#bc7348" d="M157 88l25 47h-50Z" />
      <path fill="#954c38" d="M157 88v47h25Z" />
      <path
        fill="#143b38"
        d="M132 134h50v5h-50Zm3 36h44v4h-44Zm9 10h7v22h-7Zm18 0h7v22h-7Z"
      />
      <circle
        cx="157"
        cy="154"
        r="13"
        stroke="#153b37"
        strokeWidth="3"
        fill="#ffe6a4"
      />
      <path
        fill="none"
        stroke="#153b37"
        strokeWidth="2.5"
        d="m151 151 6 3 5-7"
      />
      {[
        [91, 179],
        [198, 159],
        [235, 186],
        [59, 204],
        [133, 204],
        [180, 199],
      ].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path
            fill={i % 2 ? "#1c5048" : "#143b38"}
            d="M-22 21 0 0l22 21v29h-44Z"
          />
          <path
            fill={i % 2 ? "#bc6340" : "#d49651"}
            d="M-28 23 0-4l28 27h-8L0 4l-20 19Z"
          />
          <path
            fill="#ffda86"
            d="M-12 26h6v10h-6Zm16 0h6v10H4Zm-7-12h6v7h-6Z"
          />
        </g>
      ))}
    </g>
  );
}

export default function NightPost() {
  return (
    <div className={styles.scene} aria-hidden="true">
      <svg viewBox="0 0 350 240">
        <Sky />
        <ClockTown />
      </svg>
      <svg viewBox="0 0 350 240">
        <g transform="translate(350 0) scale(-1 1)">
          <Sky />
        </g>
        <Courier />
      </svg>
    </div>
  );
}
