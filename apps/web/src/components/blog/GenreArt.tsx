import GenreCat from "./GenreCat";
import type { Genre } from "./JournalArt";

const gold = "#f7cd84";
const page = "#fff0c9";
const ink = "#102829";
const rust = "#d56843";
const sage = "#74a495";

function Star({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      fill={gold}
      d="M0-11Q1-2 9 0 1 2 0 11-1 2-9 0-1-2 0-11"
    />
  );
}

function Bindings({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[rust, sage, gold, "#a85c45", sage, page].map((color, i) => {
        const height = [37, 46, 39, 43, 34, 40][i];
        return (
          <g key={i} transform={`translate(${i * 14} ${-height})`}>
            <rect width="13" height={height} fill={color} rx="1" />
            <path
              fill={i === 2 || i === 5 ? "#855235" : page}
              d={`M2 4h9v2H2ZM5 11h3v11H5ZM2 ${height - 6}h9v2H2Z`}
            />
          </g>
        );
      })}
    </g>
  );
}

function OpenPages() {
  return (
    <>
      <path fill={rust} d="M53 143h129l7 27H46Z" />
      <path
        fill={page}
        d="M56 138q34-8 62 11 27-19 61-11l5 27q-39-10-66 3-28-13-67-3Z"
      />
      <path
        fill="none"
        stroke="#bd9556"
        strokeWidth="2"
        d="M118 149v18m-61-9q36-7 56 4m10 0q26-11 56-4"
      />
      <path fill={rust} d="M80 156l10 1-3 12-5-5-6 5Z" />
    </>
  );
}

const scenes = {
  bookshelf: (
    <g>
      <path
        fill={ink}
        stroke={gold}
        strokeWidth="2"
        d="M57 169V59h108v110ZM57 114h108"
      />
      <Bindings x={69} y={113} />
      <g transform="translate(222 0) scale(-1 1)">
        <Bindings x={69} y={168} />
      </g>
      <path fill={gold} d="M52 55h118v6H52ZM52 111h118v5H52Z" />
      <path
        stroke={page}
        strokeWidth="4"
        d="M173 170l-32-91m53 91-32-91m-15 17h20m-14 18h20m-13 18h19m-13 18h19"
      />
    </g>
  ),
  "reading-log": (
    <g>
      <path fill={rust} d="M53 154h112v16H53Z" />
      <path fill={page} d="M61 157h104v10H61Z" />
      <path
        fill={ink}
        stroke={gold}
        strokeWidth="2"
        d="M74 153v-25l12-10v-9h30v9l12 10v25Z"
      />
      <path fill={gold} d="M81 106h40v7H81Z" />
      <Star x={101} y={136} />
      <path
        fill={page}
        d="M112 103Q116 64 195 55l-18 22-19 5 13 4q-21 18-59 17Z"
      />
      <path stroke="#b68342" strokeWidth="3" d="M100 110l74-42" />
    </g>
  ),
  "reading-habits": (
    <g>
      <path stroke={gold} strokeWidth="5" d="M69 61v102m90-102v102" />
      <path
        fill={ink}
        stroke={page}
        strokeWidth="2"
        d="M78 61q1 33 32 50v3q-30 16-32 49h72q-2-33-32-49v-3q31-17 32-50Z"
      />
      <path
        fill={gold}
        d="M86 78h56q-9 20-28 30-22-14-28-30ZM84 159q13-16 30-19 17 3 30 19Z"
      />
      <path
        stroke={gold}
        strokeWidth="2"
        strokeDasharray="3 4"
        d="M114 107v34"
      />
      <path fill={rust} d="M59 52h110v9H59Zm0 109h110v9H59Z" />
      <Star x={184} y={66} />
    </g>
  ),
  "book-reviews": (
    <g>
      <path fill={page} d="M119 43v64H78Zm6 19 31 45h-31Z" />
      <path fill={gold} d="M120 42h30l-30 13ZM66 113h102l-18 17H87Z" />
      <path
        stroke={sage}
        strokeWidth="3"
        fill="none"
        d="M61 129q10-7 20 0t20 0 20 0 20 0 20 0 20 0"
      />
      <OpenPages />
    </g>
  ),
  literature: (
    <g>
      <path
        fill={page}
        d="M55 83l62-43 63 43Zm8 5h108v8H63Zm0 66h108v6H63Zm-9 10h126v6H54Z"
      />
      <path fill={ink} d="M78 77l39-27 39 27Z" />
      <Star x={117} y={66} size={0.8} />
      {[71, 97, 123, 149].map((x) => (
        <g key={x} transform={`translate(${x} 96)`}>
          <path fill={page} d="M0 0h15v6h-2v45h2v6H0v-6h2V6H0Z" />
          <path stroke="#ad874b" strokeWidth="2" d="M7 8v41" />
        </g>
      ))}
    </g>
  ),
  "reading-tools": (
    <g>
      <rect
        x="59"
        y="52"
        width="89"
        height="117"
        rx="6"
        fill={ink}
        stroke={gold}
        strokeWidth="2"
      />
      <path fill={page} d="M66 60h75v96H66Z" />
      <path
        stroke="#87613e"
        strokeWidth="3"
        d="M76 78h50m-50 13h56m-56 13h48m-48 13h54m-54 13h44m-44 13h48"
      />
      <circle cx="104" cy="162" r="3" fill={gold} />
      <path stroke={rust} strokeWidth="10" d="M163 127l27 37" />
      <circle
        cx="142"
        cy="102"
        r="33"
        fill={sage}
        stroke={gold}
        strokeWidth="5"
      />
      <path stroke={ink} strokeWidth="5" d="M119 90h37m-35 13h43m-39 13h30" />
      <path stroke={page} strokeWidth="3" fill="none" d="M121 85q9-13 23-10" />
    </g>
  ),
  "reading-life": (
    <g>
      <path fill={sage} d="M47 136h113v16H47Z" />
      <path fill={rust} d="M56 152h115v18H56Z" />
      <path fill={page} d="M54 139h106v10H54Zm2 16h108v12H56Z" />
      <path
        fill="none"
        stroke={gold}
        strokeWidth="6"
        d="M136 91q33-11 23 15-4 10-28 10"
      />
      <path fill={page} d="M68 85h74q-2 46-37 46T68 85ZM59 130h92l-11 6H70Z" />
      <ellipse
        cx="105"
        cy="85"
        rx="36"
        ry="5"
        fill="#693722"
        stroke={page}
        strokeWidth="3"
      />
      <path
        stroke={gold}
        strokeWidth="3"
        fill="none"
        d="M98 69c-20-14 20-21 2-37m18 34c-10-9 10-14 2-23"
      />
      <path
        fill={rust}
        d="M105 116q-20-12-10-17 5-3 10 3 5-6 10-3 10 5-10 17"
      />
    </g>
  ),
  tsumihon: (
    <g>
      <path fill={page} d="M53 86h122v84H53Z" />
      <path fill={ink} d="M63 108h53v49H63Zm62 0h39v62h-39Z" />
      <path fill={gold} d="M131 115h27v30h-27Z" />
      <circle cx="134" cy="155" r="3" fill={gold} />
      <g transform="translate(68 151) scale(.52)">
        <Bindings x={0} y={0} />
      </g>
      <path fill={ink} stroke={gold} strokeWidth="2" d="M57 45h114v25H57Z" />
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          fill={i % 2 ? page : rust}
          d={`M${58 + i * 16} 71h16l${4 * i - 10} 21q-10 18-20 0Z`}
        />
      ))}
    </g>
  ),
} satisfies Record<Genre["slug"], React.ReactElement>;

export default function GenreArt({
  genre,
  print = false,
}: {
  genre: Genre;
  print?: boolean;
}) {
  const sign = print ? (
    <g>
      <Star x={114} y={57} size={0.85} />
      <path stroke={gold} d="M68 57h31m30 0h31" />
    </g>
  ) : (
    <text
      x="114"
      y="63"
      fill={page}
      fontSize="15"
      textAnchor="middle"
      letterSpacing="3"
      fontFamily="var(--font-literary)"
    >
      つみほん
    </text>
  );
  const slug = genre.slug;
  const mirror = [
    "reading-log",
    "book-reviews",
    "literature",
    "reading-life",
  ].includes(slug);
  return (
    <svg
      className="genre-art"
      viewBox="0 0 360 198"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill="none"
        stroke={gold}
        strokeWidth="1.4"
        d="M23 170V98Q23 12 180 12T337 98v72"
      />
      <g transform={mirror ? "translate(360 0) scale(-1 1)" : undefined}>
        <path
          fill={gold}
          transform={
            slug === "tsumihon" || slug === "reading-log"
              ? "translate(12 5)"
              : undefined
          }
          d="M283 50a15 15 0 1 0 13 21q-18 1-13-21"
        />
        <Star
          x={slug === "bookshelf" ? 161 : 202}
          y={slug === "bookshelf" ? 34 : 39}
          size={0.8}
        />
        <Star x={316} y={91} size={0.6} />
        {slug !== "tsumihon" && <circle cx="272" cy="91" r="1.8" fill={page} />}

        <g transform={slug === "tsumihon" ? "translate(8 0)" : undefined}>
          {scenes[slug]}
          {slug === "tsumihon" && sign}
        </g>
        <GenreCat slug={slug} />
      </g>
      <path
        fill={gold}
        d="M11 170h338v4H11Zm29 10h122v1H40Zm158 0h122v1H198Z"
      />
      <Star x={180} y={181} size={0.65} />
    </svg>
  );
}
