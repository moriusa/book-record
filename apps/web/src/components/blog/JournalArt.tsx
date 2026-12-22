import type { CSSProperties } from "react";
import { blogCategories } from "@/data/blogCategories";
import BookshopCat, { RiversideCat } from "@/components/ui/BookshopCat";

export type Genre = (typeof blogCategories)[number];

export const genreColors = {
  bookshelf: "#15493d",
  "reading-log": "#63384b",
  "reading-habits": "#304764",
  "book-reviews": "#82412e",
  literature: "#493954",
  "reading-tools": "#255360",
  "reading-life": "#56542e",
  tsumihon: "#123e38",
} satisfies Record<Genre["slug"], string>;

export function genreFor(names?: readonly string[]) {
  return blogCategories.find(({ name }) => names?.includes(name));
}

export function binding(genre?: Genre) {
  return { "--cloth": genreColors[genre?.slug ?? "tsumihon"] } as CSSProperties;
}

const landscapes = [
  // Lighthouse
  <g key="beacon">
    <path fillOpacity=".85" d="M53 50 14 51v16l39-14Z" />
    <path d="M47 46l10-8 10 8ZM52 48h10v7H52ZM47 57h20v4H47ZM51 61h12l4 21H47Z" />
    <path fill="var(--cloth)" d="M55 66h4v6h-4Z" />
    <path d="M28 90l10-9 15-3h15l7 12ZM14 80h15v3H14Zm3 6h7v3h-7Z" />
  </g>,
  // Mountain railway
  <g key="train">
    <path fillOpacity=".45" d="M13 72l24-29 14 17 11-10 14 19v18H13Z" />
    <path d="M13 77h63v12h-4q-7-16-14 0h-6q-7-16-14 0h-6q-7-16-14 0h-5ZM25 66h26l8 9H25Z" />
    <path stroke="var(--cloth)" strokeWidth="3" d="M29 70h4m4 0h4m4 0h4" />
  </g>,
  // Sailing boat
  <path key="boat" d="M44 41v33H21Zm4 9 17 24H48ZM17 77h54L60 87H27Z" />,
  // Forest cabin
  <g key="cabin">
    <path d="M16 83l7-12h-5l9-21 9 21h-5l7 12h-9v6h-4v-6ZM35 69l18-20 19 20h-6v19H41V69Z" />
    <path fill="var(--cloth)" d="M45 71h6v8h-6zm10 0h7v17h-7Z" />
  </g>,
  // Hot air balloon
  <g key="balloon">
    <path d="M44 43c-11 0-18 7-18 16 0 8 7 13 12 19h12c5-6 12-11 12-19 0-9-7-16-18-16Z" />
    <path
      fill="none"
      stroke="var(--cloth)"
      strokeWidth="2.4"
      d="M42 43Q30 56 41 78m5-35q12 13 1 35"
    />
    <path stroke="currentColor" strokeWidth="1.6" d="M39 77l1 6m9-6-1 6" />
    <path d="M38 82h12l-1 6H39Z" />
  </g>,
];

// A full page of numbered volumes has a different vignette on every cover.
const catalogueScenes = [
  ...landscapes,
  // Tea at the window
  <g key="tea">
    <path d="M19 58h39q0 19-12 25H31Q19 77 19 58ZM15 85h53l-6 5H21Z" />
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      d="M56 62q15-4 11 6-2 7-14 7"
    />
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      d="M34 54c-6-4 5-7 0-11m11 11c-6-4 5-7 0-11"
    />
  </g>,
  // Snow peaks
  <g key="peaks">
    <path opacity=".5" d="M13 76l18-28 27 42H13Z" />
    <path d="M20 90l32-49 23 33v16Z" />
    <path fill="var(--cloth)" d="M52 48l-9 14 8-4 5 5 1-6 6 4Z" />
  </g>,
  // Secondhand bookshop
  <g key="shop">
    <path d="M21 50h46l5 13H16Zm-1 16h48v24H20Z" />
    <path fill="var(--cloth)" d="M25 70h11v20H25Zm16 0h22v13H41Z" />
    <path
      stroke="var(--cloth)"
      strokeWidth="4"
      d="M31 52l-2 10m15-10v10m13-10 2 10"
    />
    <path d="M43 75h4v8h-4Zm6-3h4v11h-4Zm5 3 4-1 3 8-4 1Z" />
  </g>,
  // Windmill
  <g key="mill">
    <path d="M13 86q29-14 62-4v8H13ZM35 83l4-20 5-5 5 5 4 20Z" />
    <g transform="translate(44 60) rotate(36)">
      {[0, 90, 180, 270].map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle})`}
          d="M-1 0v-20h6L2-6H1v6Z"
        />
      ))}
    </g>
  </g>,
  // Books on a shelf
  <g key="shelf">
    <path d="M16 85h56v5H16Zm4-33h11v30H20Zm14-10h12v40H34Zm14 10 10-3 10 30-10 3Z" />
    <path
      stroke="var(--cloth)"
      strokeWidth="2"
      d="M22 58h7m7-10h8m-8 28h8m8-19 6-2m0 19 6-2"
    />
  </g>,
  // City lights
  <g key="city">
    <path d="M13 90V68l10-9 10 9v-9h6V51l5-8 5 8v8h5v10l11-9 10 9v21Z" />
    <path fill="var(--cloth)" d="M20 73h6v7h-6Zm41 0h6v7h-6ZM41 90V76h6v14Z" />
    <circle fill="var(--cloth)" cx="44" cy="55" r="3" />
  </g>,
  // Open pages
  <g key="pages">
    <path d="M19 51q15 0 24 7v27q-9-7-24-7Zm50 0q-15 0-24 7v27q9-7 24-7Z" />
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      d="M15 57v25q15 0 29 6 14-6 29-6V57"
    />
    <path fill="var(--cloth)" d="M56 53l6-2v17l-3-3-3 3Z" />
  </g>,
];

export function StoryCover({
  genre,
  index,
  numbered = false,
}: {
  genre?: Genre;
  index: number;
  numbered?: boolean;
}) {
  const scenes = numbered ? catalogueScenes : landscapes;
  return (
    <span
      className="small-volume story-cover"
      style={genre ? binding(genre) : undefined}
      aria-hidden="true"
    >
      <svg viewBox="0 0 86 116" fill="currentColor">
        <path
          stroke="currentColor"
          fill="none"
          strokeWidth="1.3"
          d="M10 98V46a34 34 0 0 1 68 0v52ZM15 102h58"
        />
        <path d="M37 21a10 10 0 1 0 10 14q-14 0-10-14M56 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM20 38l4 5-4 5-3-5Z" />
        {scenes[index % scenes.length]}
        <path d="M15 92h58v2H15Z" />
      </svg>
      {numbered && (
        <span className="catalogue-number">
          {String(index + 1).padStart(2, "0")}
        </span>
      )}
    </span>
  );
}

export function NightDesk() {
  return (
    <div className="night-desk" aria-hidden="true">
      <div className="feature-window">
        <svg viewBox="0 0 400 222" fill="#ffda8f">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            d="M35 199v-73a165 111 0 0 1 330 0v73M42 199v-73a158 104 0 0 1 316 0v73"
          />
          <path fill="#fff0bf" d="M125 48a21 21 0 1 0 19 29q-27 0-19-29Z" />
          <path d="M87 89q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10ZM288 73q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10Z" />
          <circle cx="161" cy="46" r="1.8" />
          <circle cx="150" cy="99" r="1.6" />
          <circle cx="213" cy="38" r="1.8" />
          <circle cx="67" cy="118" r="1.5" />
          <g className="feature-comet">
            <path d="M245 65q19-10 45-12-21 4-44 14Zm-3-6q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7Z" />
          </g>
          <path
            fill="#ffeab4"
            opacity=".22"
            d="M43 156q66-62 134-16t180-14v72H43Z"
          />
          <path
            fill="#0c2529"
            d="M43 166h12v-16l13-10 13 10v14h8v-29l18-13 8 6v-10h6v15l5 3v24h13v-10l17-12 17 12v17h124v-7l14-12v-27h28v41h6v-16l12-9v62H43Z"
          />
          <path fill="#0c2529" d="M307 121l18-30 18 30Z" />
          <path stroke="#0c2529" strokeWidth="2" d="M325 100V86" />
          <circle cx="325" cy="86" r="2.5" />
          <circle cx="325" cy="134" r="9" fill="#ffedbf" />
          <path
            fill="none"
            stroke="#0c2529"
            strokeWidth="2"
            d="M325 127v7l5 2"
          />
          <path d="M61 154h5v7h-5Zm13 20h5v7h-5Zm23-34h5v8h-5Zm14 0h5v8h-5Zm-14 17h5v8h-5Zm14 14h5v8h-5Zm206-20h5v9h-5Zm11 0h5v9h-5Zm22 12h5v8h-5Z" />
          <path d="M21 198h358v4H21Zm20 10h144v1H41Zm174 0h144v1H215Zm-15-6 5 6-5 6-5-6Z" />
        </svg>
        <BookshopCat pose="newspaper" />
      </div>
    </div>
  );
}

export function JacketSprigs() {
  return (
    <>
      {["left", "right"].map((side) => (
        <svg
          key={side}
          className={`jacket-sprig sprig-${side}`}
          aria-hidden="true"
          viewBox="0 0 134 126"
          fill="#ffdb94"
        >
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            d="M0 84Q6 9 93 0M12 57Q15 31 7 14M40 19Q63 14 99 29M26 33Q9 35 0 52"
          />
          <path
            fill="var(--leaf)"
            d="M9 66Q9 51 26 44 22 60 9 66M14 46Q2 35 6 22 16 28 14 46M18 38Q15 17 26 9 28 20 18 38M26 31Q31 19 51 25 42 33 26 31M37 20Q40 7 54 5 50 16 37 20M54 18Q74 20 78 34 62 31 54 18M72 21Q84 12 101 17 90 25 72 21Z"
          />
          <path d="M20 70Q36 52 32 41 20 51 20 70M72 4Q86 4 96 10 84 12 72 4M47 41q2 10 9 12-7 2-9 12-2-10-9-12 7-2 9-12M110 22l2 5 5 2-5 2-2 6-2-6-5-2 5-2ZM9 89l3 7-3 7-3-7Z" />
          <circle cx="9" cy="13" r="3" />
          <circle cx="36" cy="75" r="2" />
          <circle cx="64" cy="42" r="1.5" />
          <circle cx="9" cy="114" r="1.6" />
        </svg>
      ))}
    </>
  );
}

// Keep the moon, engine and cat in the centre when the sides are cropped on phones.
export function NightExpress() {
  return (
    <svg
      className="night-express"
      viewBox="0 0 1200 158"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      fill="#ffda91"
    >
      <path fill="#fff1be" d="M502 10a23 23 0 1 0 23 31q-31 0-23-31Z" />
      <g className="express-comet" transform="translate(749 14)">
        <path
          fill="#ffefba"
          d="M0 0Q27-10 73-12Q28-8 0 2ZM0-5l2 5 5 1-5 2-2 5-2-5-5-2 5-1Z"
        />
      </g>
      {[107, 247, 380, 446, 568, 630, 796, 879, 983, 1142].map((x, i) => (
        <g
          key={x}
          transform={`translate(${x} ${[18, 32, 17, 39, 27, 11, 35, 23, 14, 28][i]})`}
        >
          <path d="M0-8l2 6 5 2-5 2-2 6-2-6-5-2 5-2Z" />
          <circle cx="15" cy="7" r="1.6" />
        </g>
      ))}
      <path
        fill="var(--ridge)"
        d="M0 65l122-25 102 42 97-29 52 29 56-23 66 28 75-20 67 20 136-41 103 41 85-35 56 25 80-42 103 43v66H0Z"
      />
      <path
        fill="#cce8e0"
        opacity=".65"
        d="M93 46l29-6 41 17-34-8-11 5 3-7ZM294 61l27-8 20 11-20-5-7 5-1-5ZM737 57l36-11 32 13-29-6-9 5 2-6ZM1066 51l31-16 32 13-33-6-11 8 1-6Z"
      />
      <path
        fill="#245464"
        d="M0 87q93-83 251 5 114-52 238 11 139-37 210 2 115-56 224-6 145-68 277-15v60H0Z"
      />
      <path
        fill="#347675"
        d="M0 100q125-40 268 11 110-42 219-1 107-26 209 0 172-58 284 0 117-45 220-26v61H0Z"
      />
      <path fill="#72b9aa" d="M248 118h544v26H248Z" />
      <path
        stroke="#ffe3a4"
        strokeWidth="2"
        d="M378 126h25m54 10h32m-12-6h39m40-8h22m-33 5h35m28 11h64"
      />
      {[221, 253, 316, 878, 926, 1003].map((x, i) => (
        <g key={x} transform={`translate(${x} ${[85, 89, 80, 81, 85, 76][i]})`}>
          <path fill="#132e40" d="M0 0v-9l6-5 6 5v9Z" />
          <path d="M2-8h3v4H2ZM7-8h3v4H7Z" />
        </g>
      ))}
      <g fill="#0b2829">
        <path d="M0 97h1200v8H0Z" />
        {Array.from({ length: 15 }, (_, i) => (
          <path
            key={i}
            transform={`translate(${i * 80} 104)`}
            d="M0 40V0h80v40h-6a34 34 0 0 0-68 0Z"
          />
        ))}
      </g>
      <path stroke="#edc788" strokeWidth="2" d="M0 97h1200" />
      <g fill="#863e45" stroke="#edc788" strokeWidth="1.4">
        {[365, 421, 477].map((x) => (
          <g key={x} transform={`translate(${x} 74)`}>
            <path d="M0 18V4Q0 0 4 0h44q4 0 4 4v14Z" />
            <path
              fill="#ffd584"
              stroke="none"
              d="M5 5h7v7H5zm12 0h7v7h-7zm12 0h7v7h-7zm12 0h6v7h-6Z"
            />
            <circle cx="9" cy="20" r="3" />
            <circle cx="43" cy="20" r="3" />
          </g>
        ))}
        <path
          fill="#122e40"
          d="M533 92V72h-2v-3h25v3h-2v8h15v-6h-2v-4h10v4h-2v6h5v9l6 5h-8Z"
        />
        <path fill="#ffdb8d" d="M539 74h9v8h-9Z" />
        <circle cx="544" cy="91" r="6" />
        <circle cx="559" cy="91" r="6" />
        <circle cx="574" cy="93" r="4" />
      </g>
      <path
        fill="none"
        stroke="#ffe5ad"
        strokeLinecap="round"
        strokeWidth="2"
        d="M572 64c-4-12-20 1-26-12m-7 4-6-1"
      />
      <path opacity=".6" d="M582 84l53-10v18Z" />
      <path
        fill="#092427"
        d="M0 73q145 9 280 49t240 22H0Zm600 71q68-33 199-24 72 2 171-28t230-17v69Z"
      />
      <path fill="#092427" d="M0 143h1200v15H0Z" />
      {[50, 86, 183, 280, 815, 872, 1018, 1089, 1122].map((x, i) => (
        <path
          key={x}
          transform={`translate(${x} 144) scale(${[1.4, 1, 0.84, 0.65][i % 4]})`}
          fill="#092427"
          d="M0-90l-16 40h7l-15 23h9l-17 27h64L15-27h9L9-50h7Z"
        />
      ))}
      <g transform="translate(653 26)">
        <RiversideCat />
      </g>
    </svg>
  );
}
