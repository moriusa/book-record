import {
  CatCollar,
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Head,
  Paw,
  Tail,
} from "@/components/ui/BookshopCat";
import styles from "./legal.module.css";

function ReadingDesk() {
  return (
    <>
      <g transform="translate(227 36) scale(1.26)">
        <Tail d="M40 116C107 128 65 53 99 58q12 2 8 16" />
        <path
          fill="#102829"
          stroke="#e6cf9f"
          strokeWidth="1.5"
          d="M-48 116Q-48 80-22 64l4-12h36l4 12q26 16 26 52Z"
        />
        <FrontBib />
        <FrontCollar />
        <g className={styles.portrait}>
          <FrontPortrait />
        </g>
      </g>
      <g transform="translate(227 197)" stroke="#ae713d" strokeWidth="1.6">
        <path
          fill="#a44b32"
          stroke="#ecba70"
          d="M-87-42q50-12 87 4 37-16 87-4V-1Q35-9 9 3H-9Q-35-9-87-1Z"
        />
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <path fill="#f3d297" d="M0-38q24-18 82-9v40q-54-7-82 7Z" />
            <path fill="#fff1c9" d="M0-38q29-22 78-14v39Q28-21 0-4Z" />
            <path
              fill="none"
              d="M14-37q21-9 50-6M14-28q21-9 50-6M14-19q18-7 34-6"
            />
            <path
              fill="#f5e6bf"
              stroke="#ba8d51"
              d="M51-53q0-13 13-13t13 13q0 6-13 6t-13-6Z"
            />
            <path d="M60-48v-5m8 5v-5" />
          </g>
        ))}
      </g>
      <g stroke="#f1c67c" strokeWidth="1.7" transform="translate(0 2)">
        <path
          fill="#e6ad62"
          d="M73 149Q55 143 47 121l10 5-12-12-3-12 11 7-12-14-2-30q27 20 32 42l-7 10 9-4q6 17 0 36Z"
        />
        <path d="M46 82q24 39 31 86" fill="none" stroke="#813c2c" />
        <path fill="#264559" d="M61 198v-25l8-6v-6h21v6l8 6v25Z" />
        <path d="M66 161h27M62 177h35M62 192h35" />
        <path fill="#efbd71" d="M79 180l3 4-3 5-3-5Z" />
      </g>
    </>
  );
}

function Archive() {
  return (
    <>
      <g transform="translate(157 87) scale(-1.06 1.06)">
        <Tail d="M47 96Q99 108 98 68C96 35 119 43 116 56" />
        <path
          fill="#102829"
          stroke="#ead5a5"
          strokeWidth="1.5"
          d="M-13 106l1-37q-5-26 4-40l1-15h29q6 17 24 34 16 17 15 40 0 18-16 18Z"
        />
        <path fill="#f5e6bf" d="M-10 24l26-4-4 26-4-4-7 19-6-8-4 5Z" />
        <path
          fill="none"
          stroke="#bda87d"
          strokeWidth="1.4"
          d="M6 66v32m33-30q-22 1-18 30"
        />
        <g transform="translate(-17 106)">
          <Paw />
        </g>
        <g transform="translate(4 106)">
          <Paw />
        </g>
        <CatCollar band="M-10 15Q8 22 22 10l7 11Q12 34-12 27Z" x={-5} y={32} />
        <g transform="rotate(-6) translate(-493 -282)">
          <Head collar={false} />
        </g>
      </g>
      <g transform="translate(202 199)" stroke="#efc377" strokeWidth="1.7">
        <path fill="#824539" d="M7-62h124V0H7Z" />
        <path fill="#ac5739" d="M3-77h132v21H3Z" />
        <path fill="none" d="M14-48h110v40H14Z" />
        <path fill="#ebb85f" d="M17-77h9v21h-9ZM112-77h9v21h-9Z" />
        <path strokeWidth="6" fill="none" d="M56-56v-12a13 13 0 0 1 26 0v12" />
        <rect
          x="48"
          y="-56"
          width="42"
          height="35"
          rx="4"
          fill="#f2c978"
          stroke="#814630"
        />
        <path
          fill="#153735"
          stroke="none"
          d="M67-37a5.5 5.5 0 1 1 4 0l2 8h-8Z"
        />
        <path
          fill="#ffe19a"
          stroke="none"
          d="M30-39l4 10-4 10-4-10ZM108-39l4 10-4 10-4-10Z"
        />
      </g>
    </>
  );
}

export default function LegalCover({ privacy }: { privacy: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 226"
      className={styles.art}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill={privacy ? "#254e58" : "#19384e"}
        stroke="#e2b879"
        strokeWidth="2"
        d="M67 200V145Q67 17 200 17T333 145V200Z"
      />
      <path
        stroke="#75a09a"
        fill="none"
        d="M74 198V145Q74 24 200 24T326 145V198"
      />
      <path fill="#396961" d="M75 147q55-41 131 5 65-65 119-12v60H75Z" />
      <path
        fill="#102f36"
        d="M75 170l43-35 33 25 93-8 28 8 30-20 23 16v44H75Z"
      />
      <g
        fill="#ffdb86"
        transform={privacy ? "translate(400 0) scale(-1 1)" : undefined}
      >
        <path d="M137 66a18 18 0 1 0 21 24Q134 90 137 66Z" />
        <path
          className={styles.spark}
          d="M46 28q1 10 9 13-8 3-9 13-1-10-9-13 8-3 9-13ZM357 42q2 13 11 16-9 3-11 16-2-13-11-16 9-3 11-16Z"
        />
        <circle cx="173" cy="45" r="2.5" />
        <circle cx={privacy ? "194" : "114"} cy="103" r="2" />
        <circle cx="320" cy="45" r="2.4" />
      </g>
      {privacy ? <Archive /> : <ReadingDesk />}
      <path stroke="#edc17d" strokeWidth="2.5" d="M16 201h368" />
      <path stroke="#d9ab6c" d="M40 208h320" />
    </svg>
  );
}
