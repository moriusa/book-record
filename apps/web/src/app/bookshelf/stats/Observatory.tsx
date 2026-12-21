import { CatCollar, Head, Paw, Tail } from "@/components/ui/BookshopCat";
import styles from "./statistics.module.css";

function Stargazer() {
  return (
    <svg
      className={styles.cat}
      viewBox="0 0 296 220"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g transform="translate(-322 -205)">
        <Tail d="M536 382C599 405 553 314 587 314Q599 314 596 329" />
        <path
          fill="#102829"
          stroke="#e6cf9f"
          strokeWidth="1.8"
          d="M514 302c8 16 36 31 36 67q0 20-16 27h-59q-3-7 7-9l-2-28q-6-14 0-29l7-28Z"
        />
        <path fill="#f5e6bf" d="M485 308l14 4-5 19-4 11-1-5-6 19q-7-10-1-25Z" />
        <path
          fill="none"
          stroke="#e9ce95"
          strokeWidth="1.5"
          d="M525 358q-20 5-17 26m-17-30 2 34"
        />
        <g transform="translate(475 396)">
          <Paw />
        </g>
        <path fill="#f5e6bf" d="M495 396q1-7 11-7l7 7Z" />
        <CatCollar
          band="M485 298Q501 308 516 300l4 11q-19 10-38 0Z"
          x={490}
          y={319}
        />
        <g transform="rotate(13 500 303)">
          <Head collar={false} />
        </g>
      </g>
      <g stroke="#e6bd77" strokeWidth="2">
        <path fill="#a95433" d="M138 192h126v13H138q-10-6 0-13Z" />
        <path fill="#f9db9b" stroke="none" d="M144 195h118v7H144Z" />
        <path fill="#416960" d="M122 206h159q9 6 0 12H122Z" />
        <path fill="#f9db9b" stroke="none" d="M124 209h150v6H124Z" />
      </g>
      <g stroke="#d8a259" strokeWidth="6" fill="none">
        <path d="M44 217 91 54l36 163M91 54v148" />
        <path stroke="#ad7338" strokeWidth="3" d="M57 174h59" />
      </g>
      <g
        transform="translate(19 10) rotate(18)"
        stroke="#f4cb81"
        strokeWidth="2"
      >
        <path fill="#a26736" d="M69 3h60v10H69Z" />
        <path fill="#223c38" d="M126 0h9v16h-9ZM59-2h46v20H59Z" />
        <path fill="#bf703c" d="M0-8h75v32H0Z" />
        <path fill="#113731" d="M0-11h10v38H0ZM67-9h10v34H67Z" />
        <path d="M18-5v26M59-5v26" />
        <path
          fill="#ffdb89"
          stroke="none"
          d="M38-4q2 10 10 12-8 1-10 12-2-11-10-12 8-2 10-12"
        />
      </g>
      <circle
        cx="91"
        cy="54"
        r="10"
        fill="#87502c"
        stroke="#ffdb89"
        strokeWidth="3"
      />
      <circle cx="91" cy="54" r="3" fill="#ffdb89" />
    </svg>
  );
}

function Tower() {
  return (
    <svg
      className={styles.tower}
      preserveAspectRatio="xMinYMax meet"
      viewBox="0 0 300 224"
      strokeLinejoin="round"
    >
      <path fill="#ffdd90" d="M166 10a36 36 0 1 0 31 52 38 38 0 0 1-31-52Z" />
      <path d="M8 210 95 149l77 6 42 23 29 2 57 43H0Z" fill="#427064" />
      <path d="M0 165q45 5 100 36 51-53 101-17l91 40H0Z" fill="#1e5047" />
      <g stroke="#e0b978" strokeWidth="2" fill="#17403b">
        <path d="M47 202v-91h96v42h48v49Z" />
        <path d="M52 109a43 43 0 0 1 86 0Z" fill="#b85a38" />
        <path
          d="M69 108q0-36 26-42-9 11-9 42Zm53 0q0-30-27-42 12 12 12 42Z"
          fill="#873f2a"
        />
        <path d="M95 66V39l23 7-23 7" fill="#edbc71" />
        <path d="M40 108h111v9H40ZM144 144h54l-8-12h-46Z" fill="#9f5736" />
        <path d="M36 158h108v7H36Z" />
        <path d="M85 201v-17a10 10 0 1 1 20 0v17" fill="#ffda85" />
      </g>
      <path
        stroke="#ffd382"
        strokeWidth="10"
        strokeDasharray="7 11"
        d="M55 137h79M156 170h27"
      />
      <path
        fill="#0b302c"
        d="M0 180l42 10 13-35 13 36-7-2 10 21q62-25 120-12l21-62 15 39-8-3 11 30 13-40 22 51 35 11H0Z"
      />
    </svg>
  );
}

export default function Observatory() {
  return (
    <div className={styles.sky} aria-hidden="true">
      <svg
        className={styles.stars}
        viewBox="0 0 1000 220"
        preserveAspectRatio="none"
        fill="#ffdc94"
      >
        <path
          stroke="#dbb872"
          strokeWidth="1"
          fill="none"
          d="M43 55 95 30l36 14 37-21M780 24l43 20 62-17 49 35"
        />

        <g className={styles.sparkles}>
          {[
            [43, 55],
            [95, 30],
            [131, 44],
            [168, 23],
            [260, 88],
            [780, 24],
            [823, 44],
            [885, 27],
            [934, 62],
            [949, 96],
            [690, 156],
            [318, 159],
          ].map(([x, y]) => (
            <path
              key={x}
              transform={`translate(${x} ${y})`}
              d="M0-7Q1-1 5 0 1 1 0 7-1 1-5 0-1-1 0-7"
            />
          ))}
        </g>
      </svg>
      <Tower />
      <Stargazer />
    </div>
  );
}
