const shortcuts = {
  lists: (
    <>
      <path d="M6 10h25v21H6Z" fill="#b55b38" />
      <path d="M11 5h21v22H11Z" />
      <path d="M15 11h13m-13 5h13m-13 5h9" stroke="#fff1ce" strokeWidth="2" />
    </>
  ),
  picks: (
    <>
      <path fill="#a44f30" d="M11 18h14l4 15-11-5-11 5Z" />
      <circle cx="18" cy="13" r="11" />
      <path fill="#ffda88" d="m18 5 2 5 6 1-5 4 1 6-4-3-5 3 1-6-4-4 6-1Z" />
    </>
  ),
  stats: (
    <>
      <path d="M4 29V19h7v10Zm10 0V14h7v15Zm10 0V9h7v20Z" />
      <path fill="#a44f30" d="M11 2q1 7 7 8-6 1-7 7-1-6-7-7 6-1 7-8" />
    </>
  ),
  guide: (
    <>
      <path d="M3 9Q10 8 17 13V30Q9 25 3 26ZM33 9Q26 8 19 13V30Q27 25 33 26Z" />
      <path
        fill="#ad5731"
        d="M13 10Q13 1 20 2Q26 3 23 9L19 12v3h-3v-4l4-4q0-4-4-1l-1 4Z"
        stroke="#fffaf0"
        strokeWidth=".7"
      />
      <circle cx="17.5" cy="18" r="1.8" fill="#ffdd99" />
    </>
  ),
};

export function ShelfMark({ name }: { name: keyof typeof shortcuts }) {
  return (
    <svg viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">
      {shortcuts[name]}
    </svg>
  );
}

export function ShelfCrest({ arrivals = false }: { arrivals?: boolean }) {
  return (
    <svg viewBox="0 0 52 46" fill="currentColor" aria-hidden="true">
      {arrivals ? (
        <>
          <path d="M5 30h43v11H5Zm4-13h33v11H9Z" />
          <path d="M9 33h32v5H9Zm6-13h24v5H15Z" fill="#f5d998" />
          <path
            d="M25 0q1 7 8 9-7 1-8 10-1-9-8-10 7-2 8-9m15 6q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5M9 7q1 4 4 4-3 1-4 5-1-4-4-5 3 0 4-4"
            fill="#ab572d"
          />
        </>
      ) : (
        <>
          <path d="M3 39h46v4H3Zm4-23h8v21H7Zm10-4h8v25h-8Zm10 6 7-2 6 19-7 2Z" />
          <path
            d="M9 20h4m6-4h4M9 33h4m6 0h4m7-12 4-1"
            stroke="#ffe1a4"
            strokeWidth="2"
          />
          <path
            d="M36 14Q24 12 26 2q9 1 10 12M37 14Q36 3 48 2 47 12 37 14"
            fill="#ac592e"
          />
        </>
      )}
    </svg>
  );
}

export function ShelfCorners() {
  return (
    <div className="room-gilding" aria-hidden="true">
      {["left", "right"].map((side) => (
        <svg key={side} viewBox="0 0 116 112" fill="currentColor">
          <path
            d="M10 107V10H116M11 81Q17 18 89 10"
            fill="none"
            stroke="currentColor"
          />
          <path d="M10 16q0-6 6-6l-6-6-6 6Zm9 31Q9 27 20 17Q26 30 19 47M21 42Q28 24 44 28Q35 38 21 42M33 28Q38 14 51 15Q47 24 33 28M15 66Q15 49 30 45Q28 57 15 66M11 84Q13 69 23 66Q23 78 11 84M61 16Q74 10 84 17Q72 22 61 16" />
          <path d="M50 35q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8M80 24q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6" />
          <circle cx="30" cy="19" r="3" />
          <circle cx="32" cy="62" r="2.3" />
        </svg>
      ))}
      <svg className="room-inlay" viewBox="0 0 124 28" fill="currentColor">
        <path d="M0 14h39m46 0h39" stroke="currentColor" />
        <path d="M62 1q1 11 10 13-9 1-10 13-1-12-10-13 9-2 10-13m-16 8 3 5-3 5-3-5zm32 0 3 5-3 5-3-5z" />
      </svg>
    </div>
  );
}
