import BookshopCat from "../ui/BookshopCat";

export function MoonSprig() {
  return (
    <svg
      className="room-sprig"
      viewBox="0 0 184 40"
      fill="currentColor"
      aria-hidden="true"
    >
      {[false, true].map((reverse) => (
        <g
          key={String(reverse)}
          transform={reverse ? "translate(184) scale(-1 1)" : undefined}
        >
          <path fill="none" stroke="currentColor" d="M4 19Q44 36 70 17" />
          <path d="M16 23Q8 23 7 14Q15 16 16 23M25 26Q15 25 14 32Q23 33 25 26M32 26Q22 23 23 15Q31 18 32 26M42 26Q33 24 32 35Q40 33 42 26M50 25Q41 21 43 11Q51 16 50 25M58 23Q47 26 49 34Q57 31 58 23M63 21Q56 18 60 9Q65 15 63 21" />
          <circle cx="3" cy="19" r="2" />
          <circle cx="34" cy="12" r="2.6" />
          <circle cx="68" cy="27" r="2" />
        </g>
      ))}
      <path d="M92 5a15 15 0 1 0 13 23Q87 26 92 5M103 4q1 8 6 9-5 1-6 9-1-8-6-9 5-1 6-9" />
    </svg>
  );
}

export function DawnBook() {
  return (
    <svg className="room-dawn" viewBox="0 0 240 132" aria-hidden="true">
      <g fill="#f3d49a">
        <circle cx="119" cy="66" r="43" />
        <path d="M49 27q1 10 8 11-7 1-8 11-1-10-8-11 7-1 8-11M184 11l3 7 5 2-5 2-3 7-3-7-5-2 5-2z" />
      </g>
      <path
        fill="#a36a42"
        d="M98 48q9-3 16 2 7-11 20-12-13 6-18 17-6-6-18-7M131 56q5-2 10 1 4-6 11-6-8 4-10 10-5-5-11-5"
      />
      <path fill="#668e78" d="M26 91Q48 42 93 70T160 74Q187 47 219 91Z" />
      <path fill="#34645c" d="M17 86Q60 67 93 81Q150 50 223 86L120 109Z" />
      <path
        stroke="#edcb8b"
        fill="none"
        d="M12 86Q62 71 120 103Q169 74 228 86M60 60l-8-4m17-12-8-8m15-10 6 8m12-8-4-11m29 2V4m24 19 5-11m12 22 7-9m6 20 11-6m-5 18 12-3"
      />
      <path
        fill="#cf754d"
        d="M8 93Q62 89 120 113Q170 90 232 93L224 101Q170 98 120 120Q68 99 16 101Z"
      />
      <path
        fill="#ffeed0"
        d="M19 82Q76 77 120 103Q170 77 221 82L229 94Q168 90 120 115Q68 91 11 94Z"
      />
      <path
        fill="none"
        stroke="#ac7c4a"
        d="M120 103v12M17 89q50-2 97 19m13 0q44-20 95-19"
      />
      <path fill="#ba5636" d="M159 92l9-2 6 29-6-3-4 6Z" />
    </svg>
  );
}

export function NightPost() {
  return (
    <div className="room-post" aria-hidden="true">
      <div className="room-stamp">
        <BookshopCat pose="reading" />
      </div>
      <svg
        viewBox="0 0 113 72"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M0 27q13-7 26 0t26 0m-52 9q13-7 26 0t26 0m-52 9q13-7 26 0t26 0" />
        <circle cx="80" cy="36" r="27" />
        <circle cx="80" cy="36" r="22" strokeDasharray="2 2" />
        <path
          d="M79 21a15 15 0 1 0 13 22Q76 41 79 21Zm11 1q1 7 5 8-4 1-5 8-1-7-5-8 4-1 5-8"
          fill="currentColor"
          stroke="none"
        />
      </svg>
    </div>
  );
}
