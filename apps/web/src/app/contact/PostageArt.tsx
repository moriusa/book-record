const motifs = {
  lens: (
    <>
      <path fill="#405976" d="M0 0h72v50H0Z" />
      <path fill="#71909e" d="M0 43l13-9 10 7 22-11 13 6 14-9v23H0Z" />
      <path stroke="#f3ce88" strokeWidth="6" d="M41 30l12 12" />
      <path stroke="#ad522e" strokeWidth="3" d="M44 33l9 9" />
      <circle
        cx="33"
        cy="21"
        r="14"
        fill="#162f44"
        stroke="#ffdb8c"
        strokeWidth="3"
      />
      <path fill="#ffefbd" d="M33 11q1 8 8 10-7 1-8 10-1-9-8-10 7-2 8-10Z" />
    </>
  ),
  idea: (
    <>
      <path fill="#16524e" d="M0 0h72v50H0Z" />
      <path
        stroke="#efbe75"
        strokeWidth="1.8"
        d="M36 5v4M17 14l5 4m-8 9h6m35-13-5 4m8 9h-6"
      />
      <path fill="#ffe1a1" d="M30 37q-4-7 0-16h12q4 9 0 16Z" />
      <path fill="#d36232" d="M36 26q-8 10 0 10t0-10Z" />
      <path
        fill="#da9145"
        stroke="#ffcf79"
        d="M24 21q6-2 9-8h6q3 6 9 8ZM30 37h12l5 5H25Z"
      />
    </>
  ),
  chat: (
    <>
      <path fill="#804255" d="M0 0h72v50H0Z" />
      <path fill="#ecaa72" d="M40 19a13 11 0 0 1 11 19l2 6-9-3q-18 0-17-12Z" />
      <path
        fill="#ffebbd"
        stroke="#804255"
        strokeWidth="2"
        d="M33 7c22 0 22 26 0 26l-10 6 1-8C9 24 16 7 33 7Z"
      />
      <path stroke="#804255" strokeWidth="3.5" d="M26 20h.1m6 0h.1m6 0h.1" />
    </>
  ),
};

export function PostageArt({
  kind,
  width,
}: {
  kind: keyof typeof motifs;
  width?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 50"
      width={width}
      height={width && (width * 50) / 72}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {motifs[kind]}
      <path
        fill="#ffe5ab"
        d="M11 6q0 5 4 6-4 1-4 6-1-5-5-6 4-1 5-6ZM60 30l3 5-3 5-3-5Z"
      />
      <circle cx="61" cy="10" r="1.6" fill="#ffdc8c" />
      <circle cx="14" cy="32" r="1.5" fill="#ffdc8c" />
    </svg>
  );
}

export function FlyingLetter() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 32"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path stroke="#eabe78" strokeWidth="2" d="M3 15h7M1 21h10" />
      <g transform="rotate(-12 29 16)">
        <path
          fill="#f6d89d"
          stroke="#ffedbf"
          strokeWidth="1.6"
          d="M15 6h28v20H15Z"
        />
        <path
          fill="#fff3cf"
          stroke="#9f603a"
          d="M15 26l14-11 14 11M15 6l14 12L43 6"
        />
        <circle cx="29" cy="17" r="4.2" fill="#b54f2c" />
        <path fill="#ffdc8c" d="M29 14l2 3-2 3-2-3Z" />
      </g>
    </svg>
  );
}
