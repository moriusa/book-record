import BookshopCat, {
  CatCollar,
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Tail,
  Head,
  Paw,
} from "../ui/BookshopCat";

const gold = "#ffdb89";
const ink = "#102829";
const paper = "#f5e6bf";

export type Daylight = "morning" | "day" | "evening" | "night";

export function daylight(hour: number): Daylight {
  if (hour < 6 || hour >= 22) return "night";
  if (hour < 11) return "morning";
  if (hour < 17) return "day";
  return "evening";
}

export function DayMark({ time }: { time: Daylight }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" fill="currentColor">
      {time === "night" ? (
        <path d="M15 2a12 12 0 1 0 11 17Q10 21 15 2Zm6 1q0 6 5 7-5 1-5 6-1-5-5-6 5-1 5-7" />
      ) : time === "day" ? (
        <>
          <circle cx="14" cy="14" r="6" />
          <path
            d="M14 1v5m0 16v5M1 14h5m16 0h5M5 5l3 3m12 12 3 3M5 23l3-3M20 8l3-3"
            stroke="currentColor"
            strokeWidth="2"
          />
        </>
      ) : (
        <>
          <path
            d="M1 18h26M5 22h18m-14 4h10M14 2v5M4 7l4 4m16-4-4 4"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M6 18a8 8 0 0 1 16 0"
            fill={time === "morning" ? "none" : "currentColor"}
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </>
      )}
    </svg>
  );
}

function Pines({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M-3 0v-15l-23 4 16-25-11 3 15-25-9 3L0-87l15 32-9-3 15 25-11-3 16 25-23-4V0Z"
    />
  );
}

function Cottage({ lit }: { lit: boolean }) {
  return (
    <g>
      <path fill="#0d3433" d="M0 169Q57 144 121 183L0 187Z" />
      <path d="M42 166v-22l24-20 23 20v25Z" fill="#123633" />
      <path d="M89 169v-25l-23-20h30l21 22v27Z" fill="#34534a" />
      <path d="M80 133v-15h8v14" fill="#955739" />
      <path fill="#ba6744" d="M63 122h34l24 25H87Z" />
      <path
        d="M36 147l28-25 26 25h31"
        fill="none"
        stroke="#e3b375"
        strokeWidth="3"
      />
      <path
        fill={lit ? gold : "#b3cdc2"}
        d="M50 149h9v11h-9Zm20 0h9v11h-9Zm25 2h6v9h-6Zm11 0h6v9h-6Z"
      />
      <path fill="#edca8b" d="M35 168h79v3H35Zm5 5h62v2H40Z" />
      <path fill="#133537" d="M44 170v7h4v-7Zm59 0v8h4v-8Z" />
      {lit && (
        <path
          d="M84 117q10-5 13-13t12-10q-7 4-9 12t-16 11"
          fill="#eddfc3"
          opacity=".73"
          className="room-chimney"
        />
      )}
    </g>
  );
}

function Lantern() {
  return (
    <g fill={gold} className="room-lantern">
      <path stroke="#f5d697" strokeWidth="1.5" d="M333 -800V58" />
      <circle
        cx="333"
        cy="62"
        r="5"
        fill="none"
        stroke={gold}
        strokeWidth="2"
      />
      <circle cx="333" cy="88" r="24" opacity=".12" />
      <path d="m314 77 19-12 19 12zm5 4h28l-5 22h-18Z" />
      <path
        d="M319 106h28M329 80l2 24m6-24-2 24"
        stroke="#b0773d"
        strokeWidth="3"
      />
    </g>
  );
}

// Both shores meet behind the cover. Leave the centre clear for hand-bound books too.
export function WindowView({ time }: { time: Daylight }) {
  const lit = time === "evening" || time === "night";
  return (
    <svg viewBox="0 0 460 264" className="room-view" aria-hidden="true">
      <g fill={gold}>
        {time === "night" ? (
          <>
            <path d="M81 22a27 27 0 1 0 22 43Q71 66 81 22" />
            <path d="M26 56q8-1 9-12 1 11 9 12-8 1-9 12-1-11-9-12m84-17q6 0 7-8 1 8 7 8-6 1-7 8-1-7-7-8" />
          </>
        ) : (
          <>
            <circle
              cx={time === "day" ? 88 : 62}
              cy={time === "day" ? 56 : 80}
              r={time === "day" ? 21 : 32}
              fill={time === "evening" ? "#ffc071" : "#ffe0a0"}
            />
            <path
              d="M23 69h42l-17-4H36Zm64-8h51l-13-5h-12ZM359 82h63l-25-5h-17Z"
              fill="#fff1cf"
              opacity=".7"
            />
            <path
              d="M29 32q7-1 12 6 3-7 11-8m10-13q5 0 9 6 3-6 10-7"
              fill="none"
              stroke={lit ? gold : "#163b3c"}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </>
        )}
        {lit &&
          [
            [23, 87],
            [39, 14],
            [129, 80],
            [115, 17],
            [308, 38],
            [365, 45],
            [392, 67],
            [433, 41],
            [400, 21],
            [443, 86],
          ].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.8" />)}
      </g>
      <path
        d="M0 104Q23 76 66 109Q108 83 170 117L291 133Q336 93 391 113Q435 71 460 82V186H0Z"
        fill="var(--room-far)"
      />
      <path
        d="M0 92Q47 108 91 139L165 134 298 170Q349 121 391 113Q433 101 460 129V172H0Z"
        fill="var(--room-near)"
      />
      <path
        d="M64 110q38-22 84-2M319 152q54-43 101-41"
        stroke="#edd497"
        fill="none"
        opacity=".74"
      />
      <path fill="var(--room-water)" d="M0 168h460v96H0Z" />
      <path
        d="M18 169h117m-68 9h34m-18 6h34m-53 6h42m-32 8h19m2 8h14m-52 8h18m20 11h35M336 171h30m-43 14h26"
        stroke={gold}
        opacity=".8"
        strokeWidth="1.8"
      />
      <Cottage lit={lit} />
      <g fill="#143f3d">
        <Pines x={24} y={173} scale={1.18} />
        <Pines x={40} y={169} scale={0.71} />
        <Pines x={384} y={172} scale={0.62} />
        <Pines x={423} y={175} scale={1.14} />
        <path d="M0 173Q93 193 168 262H0ZM460 127Q381 171 303 261H460Z" />
      </g>
      <g fill="#0b302e">
        <Pines x={11} y={238} scale={1.34} />
        <Pines x={38} y={249} scale={0.79} />
        <Pines x={451} y={212} scale={1.66} />
        <path d="M0 197Q94 220 146 264H0ZM460 173Q411 218 288 226V264H460Z" />
      </g>
      <path
        d="M23 260Q35 236 97 237m-60 9q-2-13-13-19m34 13q6-10 15-13"
        stroke="#c49b64"
        fill="none"
        strokeWidth="2"
      />
      <path
        fill="#d3ad6e"
        d="M25 227q-12-2-10-14 12 3 10 14M46 242q-12-3-12-16 12 4 12 16m15-8q-8-11-1-17 7 9 1 17m11-6q2-11 14-10-2 9-14 10m-5 13q13-2 18 8-14 1-18-8m19-4q9-10 20-5-6 6-20 5"
      />
      {lit ? (
        <Lantern />
      ) : (
        <g fill="#fff4be" className="room-butterfly">
          <path d="M353 104q-19-4-19-18 14-3 19 18 0-20 15-24 4 17-15 24 14-6 15 4-8 6-15-4-6 10-14 7-2-10 14-7" />
        </g>
      )}
    </svg>
  );
}

// Keep the sleeping profile and its collar anchored to the tucked shoulder.
function SleepingCat() {
  return (
    <svg
      className="bookshop-cat room-sleeper"
      aria-hidden="true"
      viewBox="0 0 180 149"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g fill={gold}>
        <path
          className="room-dream"
          d="M104 7Q105 19 114 20Q105 21 104 33Q103 21 94 20Q103 19 104 7Z"
        />
        <path d="M131 20q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8" />
      </g>
      <path
        d="M22 93C23 61 60 37 99 38C143 38 165 65 164 96C164 127 132 145 85 145Q23 144 22 93Z"
        fill={ink}
        stroke="#e6cf9f"
        strokeWidth="1.9"
      />
      <path
        d="M135 75C109 67 90 93 104 118"
        fill="none"
        stroke="#cfb47d"
        strokeWidth="1.5"
      />
      <g transform="translate(0 -5)">
        <path
          d="M47 99Q71 107 85 105Q95 105 94 116Q82 122 60 115Z"
          fill={paper}
          stroke="#b69663"
        />
        <path
          d="M38 111Q52 103 68 112C77 107 91 111 91 119Q91 126 80 127L46 125Z"
          fill={ink}
        />
        <path
          d="M60 115Q79 106 88 115Q95 125 81 127Q67 129 60 124Z"
          fill={paper}
          stroke="#c4a569"
        />
        <path
          d="M80 126q1-4 0-6m5 5v-5"
          fill="none"
          stroke="#b48d55"
          strokeWidth="1.35"
        />
        <CatCollar
          band="M30 92Q38 110 61 112L57 121Q34 119 24 101Z"
          x={51}
          y={122}
        />
        <g transform="translate(57 89) rotate(16) scale(-1 1) translate(-493 -282)">
          <Head asleep collar={false} />
        </g>
      </g>
      {/* The outer curve flows straight from the rump into the tail. */}
      <path
        d="M164 95C165 128 130 146 84 146C41 146 10 129 11 99Q12 84 23 89Q28 91 28 103C30 119 58 129 84 129C119 129 148 116 146 96"
        fill={ink}
        stroke="#e6cf9f"
        strokeWidth="1.9"
      />
      <path
        d="M12 99Q13 86 23 90Q27 92 27 103Q28 111 36 116L25 127Q11 115 12 99"
        fill={paper}
      />
    </svg>
  );
}

export function WindowCat({ time }: { time: Daylight }) {
  if (time === "night") return <SleepingCat />;
  if (time === "day") return <BookshopCat pose="reading" />;
  return (
    <svg
      className="bookshop-cat"
      aria-hidden="true"
      viewBox="0 0 160 148"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {time === "morning" ? (
        <>
          <path
            fill="none"
            stroke={paper}
            strokeWidth="17"
            d="M94 132C151 136 111 60 144 54"
          />
          <path
            fill="none"
            stroke={ink}
            strokeWidth="14"
            d="M94 132C139 135 124 88 131 67"
          />
          <g transform="translate(66 13)">
            <path
              fill={ink}
              stroke={paper}
              strokeWidth="1.8"
              d="M-21 56C-28 69-25 78-33 88Q-48 104-39 122Q-35 128-20 126L0 122L20 126Q35 128 39 122Q48 104 33 88C25 78 28 69 21 56Z"
            />
            <FrontBib />
            <path
              stroke="#d9bb82"
              strokeWidth="1.5"
              d="M-22 92Q-22 103-18 118M0 100V123M22 92Q22 103 18 118"
              fill="none"
            />
            {[-1, 1].map((side) => (
              <g key={side} transform={`scale(${side} 1)`}>
                <path
                  fill={paper}
                  d="M1 120Q2 115 10 115Q22 115 22 126Q22 130 11 130Q1 130 1 127Z"
                />
                <path fill="none" stroke="#b89156" d="M8 129v-4m6 4v-4" />
              </g>
            ))}
            <FrontCollar />
            <g transform="rotate(-8 0 58)">
              <FrontPortrait smiling />
            </g>
          </g>
        </>
      ) : (
        <>
          <Tail d="M100 136C149 141 146 79 124 89Q116 94 122 103" />
          <path
            fill={ink}
            stroke="#ead29d"
            strokeWidth="1.6"
            d="M34 141Q29 138 38 131L37 110Q25 92 45 60L70 53Q78 72 101 88 127 118 106 141Z"
          />
          <path fill={paper} d="M40 75l18-4-11 36-4-8-5 6Q31 91 40 75" />
          <path
            d="M52 104v31m44-32q-21 1-17 29"
            fill="none"
            stroke="#d7b774"
            strokeWidth="1.6"
          />
          <g transform="translate(46 41) rotate(23) translate(-493 -282)">
            <Head />
          </g>
          <g transform="translate(33 141)">
            <Paw />
          </g>
          <g transform="translate(65 141)">
            <Paw />
          </g>
        </>
      )}
    </svg>
  );
}
