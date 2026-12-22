const ink = "#102829";
const gold = "#efc77d";
const paper = "#fff0ce";
const red = "#cb6141";
const star = "M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12";
const pine = "M0 0l-14 36h7l-14 28h10l-17 32h56L11 64h10L7 36h7Z";

// Each ISBN keeps its own binding and view, even when the catalog order changes.
const views = [
  {
    cover: "#492d40",
    sky: "#573f62",
    scene: (
      <g>
        <path fill="#ac6970" d="M88 285l108-89 97 72 88-54 108 73v149H88Z" />
        <path fill="#77425a" d="M84 320q85-80 182-39t232-7v155H84Z" />
        <g transform="translate(-26 -24)">
          <path fill={paper} d="M321 260v-39l27-25 28 25v39Z" />
          <path fill={ink} d="M363 212v-13h7v19Z" />
          <path fill={red} d="M310 225l38-36 39 36h-12l-27-24-26 24Z" />
          <path
            fill={ink}
            d="M329 228h9v12h-9zm29 0h9v12h-9zm-15 32v-20h10v20Z"
          />
          <path
            fill="none"
            stroke={paper}
            strokeWidth="3"
            d="M366 200c15-12-13-18 7-31"
          />
        </g>
        <path fill="#362d46" d="M72 366Q281 155 505 274v158H72Z" />
      </g>
    ),
  },
  {
    cover: "#183353",
    sky: "#205477",
    scene: (
      <g transform="translate(-11 -21)">
        <path fill="#619798" d="M80 248h424v204H80Z" />
        <path fill="#276074" d="M80 273q81-18 182 3t244-4v180H80Z" />
        <path fill={gold} d="M291 233h110l-17 16h-76Z" />
        <path stroke={paper} strokeWidth="4" d="M349 228v-76" />
        <path fill={red} d="M350 151v13l27-7Z" />
        <path
          fill={paper}
          d="M343 165q-35 43-54 61h54Zm12 7q31 18 41 54h-41q10-21 0-54Z"
        />
        <path
          stroke={paper}
          strokeWidth="3"
          d="M305 257h79m-47 8h28m-183 9h48m-31 11h49m154 28h54m-46 10h26"
        />
        <path
          fill="#174052"
          d="M74 272l69-52 93 56-162 18Zm442-21-54-45-62 59h116Z"
        />
      </g>
    ),
  },
  {
    cover: "#103b35",
    sky: "#15495a",
    scene: (
      <g>
        <path fill="#548384" d="M80 304l94-76 107 87 109-82 106 66v138H80Z" />
        <path fill="#246060" d="M80 309q124-65 235 7t188-31v151H80Z" />
        {/* A train crossing the viaduct */}
        <path
          fill="#12343d"
          d="M92 229h396v203h-25V284a27 27 0 0 0-54 0v148h-18V278a27 27 0 0 0-54 0v154h-18V274a27 27 0 0 0-54 0v158h-18V278a27 27 0 0 0-54 0v154h-18V284a27 27 0 0 0-54 0v148H92Z"
        />
        <path stroke={gold} strokeWidth="4" d="M93 229h396" />
        <path
          fill={ink}
          d="M176 221v-28h67v28Zm71 0v-28h67v28Zm72 0v-32h35v10h31v-10h-4v-6h18v6h-4v23l12 9Z"
        />
        <path stroke={red} strokeWidth="4" d="M174 193h71m0 0h71m0-5h41" />
        {[185, 198, 211, 224, 256, 269, 282, 295, 330].map((x) => (
          <rect key={x} x={x} y="200" width="8" height="10" fill={gold} />
        ))}
        {[188, 232, 259, 303, 334, 358, 381].map((x) => (
          <circle key={x} cx={x} cy="221" r="5" fill={ink} />
        ))}
        <path fill={paper} d="M390 179c-4-22-39 0-67-27 16 25 52 12 67 27" />
      </g>
    ),
  },
];

const cat = (
  <g strokeLinejoin="round">
    <path
      fill={ink}
      stroke={gold}
      strokeWidth="3"
      d="M191 448q8-74 57-96h84q49 22 57 96Z"
    />
    <path fill={paper} d="M249 375l14 50 6-7 21 33 20-33 5 7 14-50Z" />
    <path fill={red} d="M231 362q57 21 118 0l5 21q-60 25-128 0Z" />
    <circle cx="290" cy="398" r="10" fill={gold} stroke={ink} strokeWidth="2" />
    <path stroke={ink} strokeWidth="2" d="M286 400h8m-4 0v7" />
    <g transform="rotate(-7 290 323)">
      <path
        fill={ink}
        stroke={paper}
        strokeWidth="3"
        d="M202 333q0-13 8-27l7-59 42 28q31-9 62 0l42-28 7 59q8 14 8 27c0 71-176 71-176 0Z"
      />
      <path fill="#c87959" d="M226 266l22 15-26 11Zm128 0-22 15 26 11Z" />
      <path
        fill={paper}
        d="M290 302q-6 33-61 39l10 6-7 4q58 56 116 0l-7-4 10-6q-55-6-61-39Z"
      />
      <path
        fill={gold}
        d="M222 310q25 10 47 3-24 25-47-3Zm136 0q-25 10-47 3 24 25 47-3Z"
      />
      <path fill="#c26e57" d="M281 341q9-3 18 0l-9 9Z" />
      <path
        fill="none"
        stroke={ink}
        strokeWidth="2.5"
        d="M279 353q6 6 11-3 5 9 11 3"
      />
      <path
        fill="none"
        stroke={gold}
        strokeWidth="2.5"
        d="M245 336q-31-6-61-2m60 10-53 9m144-17q31-6 61-2m-60 10 53 9"
      />
    </g>
  </g>
);

const book = (
  <g strokeLinejoin="round">
    <path
      fill={red}
      stroke={ink}
      strokeWidth="4"
      d="M85 441q103-21 205 21 102-42 205-21v76q-110-14-188 22h-34q-78-36-188-22Z"
    />
    <path
      fill={paper}
      stroke={ink}
      strokeWidth="3"
      d="M98 426q96-27 192 25 96-52 192-25v80q-88-16-192 23-104-39-192-23ZM290 451v78"
    />
    {[false, true].map((flip) => (
      <g
        key={String(flip)}
        transform={flip ? "translate(580 0) scale(-1 1)" : undefined}
      >
        <path
          stroke="#bc955d"
          strokeWidth="2.5"
          fill="none"
          d="M115 490q69-11 159 21m-159-34q73-12 123 8"
        />
        <g transform="rotate(8 201 422)" strokeWidth="3">
          <path
            fill={paper}
            stroke={ink}
            d="M175 428c0-35 52-35 52 0q0 14-26 14t-26-14Z"
          />
          <path stroke="#bc955d" d="M193 441v-10m16 10v-10" />
        </g>
      </g>
    ))}
  </g>
);

export default function Bookplate({ isbn }: { isbn: string }) {
  const view = views[Number(isbn.at(-2)) % views.length] ?? views[0];
  return (
    <svg width="1200" height="630" viewBox="0 0 1200 630">
      <rect width="1200" height="630" fill={view.cover} />
      <g fill="none" stroke={gold}>
        <path
          strokeWidth="2"
          d="M47 26h1106q0 21 21 21v536q-21 0-21 21H47q0-21-21-21V47q21 0 21-21Z"
        />
        <rect x="17" y="17" width="1166" height="596" />
      </g>
      {[
        [36, 36],
        [1164, 36],
        [36, 594],
        [1164, 594],
      ].map(([x, y]) => (
        <path
          key={x + "-" + y}
          fill={gold}
          transform={`translate(${x} ${y}) scale(.7)`}
          d={star}
        />
      ))}
      <defs>
        <clipPath id="window">
          <path d="M110 460V264a180 180 0 0 1 360 0v196Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#window)">
        <rect x="90" y="70" width="400" height="400" fill={view.sky} />
        <path fill={gold} d="M235 128a30 30 0 1 0 36 40q-43 1-36-40Z" />
        {[
          [163, 185, 0.8],
          [286, 126, 1.1],
          [412, 181, 0.8],
          [306, 148, 0.5],
          [202, 182, 0.4],
          [273, 179, 0.45],
          [375, 160, 0.4],
        ].map(([x, y, s]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${s})`}
            fill={paper}
            d={star}
          />
        ))}
        {view.scene}
        {[
          [116, 265, 2],
          [164, 320, 1.4],
          [435, 285, 1.7],
          [467, 244, 2.1],
        ].map(([x, y, s]) => (
          <path
            key={x}
            d={pine}
            fill={ink}
            transform={`translate(${x} ${y}) scale(${s})`}
          />
        ))}
      </g>
      <path
        fill="none"
        stroke={gold}
        strokeWidth="3"
        d="M110 440V264a180 180 0 0 1 360 0v176"
      />
      <path fill="none" stroke={gold} d="M99 440V264a191 191 0 0 1 382 0v176" />
      {cat}
      {book}
      <g fill={gold}>
        <path transform="translate(290 73) scale(1.7)" d={star} />
        <path transform="translate(290 565)" d={star} />
        <path d="M214 564h54v2h-54Zm98 0h54v2h-54Z" />
      </g>
    </svg>
  );
}
