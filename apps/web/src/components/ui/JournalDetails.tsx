export function Daybreak() {
  return (
    <svg
      viewBox="0 0 28 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M2 16h24M7 19h14M12 22h4M7 16a7 7 0 0 1 14 0" />
      <path d="M14 2v4M7 5l1.5 2M21 5l-1.5 2M2 10l2.5 1M26 10l-2.5 1" />
    </svg>
  );
}

export function RatingLandscape({ rating }: { rating: number | null }) {
  return (
    <div className="record-form-sky" aria-hidden="true">
      <svg className="journal-train" viewBox="0 0 140 56" fill="#081f26">
        <path fill="#356462" d="M0 4 30 26l13-7 24 16 11-6 62 27H0Z" />
        <path fill="#9eb8a0" d="m31 26 12-7 14 10-10-4-3 2-3-4Z" />
        <path d="M0 33h77v23h-4a8 12 0 0 0-16 0h-4a8 12 0 0 0-16 0h-4a8 12 0 0 0-16 0h-4A8 12 0 0 0 0 46Z" />
        <path d="M0 20h15v12H0Zm18 0h20v12H18Zm23 12V18h12v6h8v-4h-1v-2h7v2h-1v4h3v6l4 2Z" />
        {[2, 9, 20, 26, 32].map((x, index) => (
          <rect
            key={x}
            x={x}
            y="23"
            width="4"
            height="5"
            fill={index < (rating ?? 0) ? "#ffda8c" : "#40625e"}
          />
        ))}
        <path fill="#ffda8c" d="M44 21h6v6h-6Zm25 4h2v3h-2Z" />
        <path fill="#ffda8c" fillOpacity=".34" d="m71 25 35-6v14l-35-5Z" />
        <path
          fill="#aec6af"
          fillOpacity=".72"
          d="M63 16C58 5 30 20 17 0c15 11 47 2 46 16Z"
        />
        <path d="M61 56q21-22 79 0ZM84 49l5-11-3 1 5-13 5 13-3-1 5 11ZM101 52l4-8-2 1 4-11 4 11-2-1 5 8Z" />
      </svg>
      <svg className="journal-summit" viewBox="0 0 140 56" fill="#081f26">
        <path fill="#356462" d="m0 56 56-29 11 7 35-31 21 18 17-9v44Z" />
        <path fill="#b7c7aa" d="m79 23 23-20 21 18-17-9-4 7-5-5Z" />
        <path fill="#174647" d="m16 56 55-22 19 6 50-20v36Z" />
        <path d="M19 56q69-3 121-29v29ZM116 44l7-15-4 2 7-20 7 20-4-2 7 15ZM95 48l5-11-3 1 6-15 6 15-3-1 5 11ZM80 52l4-8-2 1 4-11 4 11-2-1 4 8Z" />
      </svg>
      <svg
        className="journal-starlight"
        viewBox="0 0 360 80"
        fill="currentColor"
        preserveAspectRatio="none"
      >
        <path d="M17 10q1 5 4 6-3 1-4 6-1-5-4-6 3-1 4-6Zm46 2 1.5 3-1.5 3-1.5-3Zm70 49 1.5 3-1.5 3-1.5-3Zm89-53 1.5 3-1.5 3-1.5-3Zm72 49q1 4 3 5-2 1-3 5-1-4-3-5 2-1 3-5Z" />
        <path
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          d="M35 17h.1M88 64h.1M105 11h.1M152 15h.1M193 66h.1M244 65h.1M270 14h.1M306 12h.1"
        />
      </svg>
      <svg className="journal-crescent" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2a10 10 0 1 0 10 12A10 10 0 0 1 12 2Z" />
      </svg>
    </div>
  );
}

export function MemoQuill() {
  return (
    <svg
      className="record-form-quill"
      viewBox="0 0 88 30"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        d="M1 20c14 5 25-9 35-4s-11 11-10 5 23 3 34-1"
      />
      <path d="M62 21C65 8 74 4 87 2l-5 8-7 2 5 .5c-4 4-9 6-14 6L78 8Z" />
    </svg>
  );
}

export function BindingSprig() {
  return (
    <svg
      className="record-form-sprig"
      viewBox="0 0 64 30"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M1 15l5-3 5 3-5 3ZM12 15q14-1 34 0-20 1-34 0ZM44 15q6-5 12 0-6 5-12 0Z" />
      <path d="M23 15Q18 15 16 9q6 0 7 6ZM34 15Q26 14 24 5q9 2 10 10ZM43 15Q42 6 34 2q0 9 9 13ZM23 15q-5 0-7 6 6 0 7-6ZM34 15q-8 1-10 10 9-2 10-10ZM43 15q-1 9-9 13 0-9 9-13Z" />
      <circle cx="61" cy="15" r="1.5" />
    </svg>
  );
}

export function BindingBook({
  editing,
  pending,
}: {
  editing?: boolean;
  pending: boolean;
}) {
  return (
    <svg
      className="record-form-book"
      viewBox="0 0 40 40"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M5 17q9-1 14 5v13q-5-5-14-5Zm30 0q-9-1-14 5v13q5-5 14-5Z" />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        d="M2 21v12q9-1 16 4h4q7-5 16-4V21"
      />
      <g className="record-form-insignia">
        {pending ? (
          <path d="M20 1q1 7 7 9-6 1-7 9-1-8-7-9 6-2 7-9Z" />
        ) : (
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            d={editing ? "m13 10 5 5L28 4" : "M20 3v13M13.5 9.5h13"}
          />
        )}
        <path d="M3 7l7 5-8-2Zm34 0-7 5 8-2ZM8 2l4 6-6-4Zm24 0-4 6 6-4Z" />
      </g>
    </svg>
  );
}
