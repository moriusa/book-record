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
