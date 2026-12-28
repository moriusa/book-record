import {
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Tail,
} from "@/components/ui/BookshopCat";
import styles from "./lists.module.css";
import type { ListAppearance } from "@/types/readingList";

const bindings = [
  {
    motif: "moon",
    color: "#134f47",
    match: /月夜|月明かり|三日月|満月|夜空/,
    art: (
      <path
        fill="currentColor"
        d="M53 26a25 25 0 1 0 21 36Q44 60 53 26M65 29q1 9 8 11-7 2-8 11-1-9-8-11 7-2 8-11"
      />
    ),
  },
  {
    motif: "ship",
    color: "#233f5d",
    match: /旅|海|船|冒険|島/,
    art: (
      <>
        <path
          fill="currentColor"
          d="M49 23v32H26Q43 39 49 23M54 29v26h19Q61 47 54 29M23 60h55l-8 9H32Z"
        />
        <path d="M23 74q7-4 14 0t14 0 14 0 13 0" />
      </>
    ),
  },
  {
    motif: "flower",
    color: "#6a3d52",
    match: /花|恋|春|桜|庭/,
    art: (
      <>
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M50 68Q14 49 27 29q10 1 14 7l9-13 9 13q5-6 14-7 13 20-23 39ZM33 37Q30 48 46 59ZM67 37Q70 48 54 59Z"
        />
        <path d="M50 63v15m-2-4q-12 0-17-10 12 0 17 10Zm4 0q12 0 17-10-12 0-17 10Z" />
      </>
    ),
  },
  {
    motif: "lantern",
    color: "#794123",
    match: /灯|明かり|夜|ミステリ/,
    art: (
      <>
        <circle cx="50" cy="28" r="6" />
        <path d="M32 40h36l-5 27 5 7H32l5-7Zm0 0 13-9h10l13 9M37 67h26" />
        <path fill="currentColor" d="M50 45q1 7 7 8-6 1-7 9-1-8-7-9 6-1 7-8" />
      </>
    ),
  },
  {
    motif: "forest",
    color: "#3e5035",
    match: /森|山|緑|自然|木々/,
    art: (
      <path
        fill="currentColor"
        d="m50 21-12 23h5L31 65h17v8H31v2h38v-2H52v-8h17L57 44h5ZM30 42 19 64h8l6-12Zm40 0 11 22h-8l-6-12Z"
      />
    ),
  },
  {
    motif: "star",
    color: "#473e65",
    match: /星|宇宙|天体|銀河/,
    art: (
      <>
        <path
          fill="currentColor"
          d="M50 21q3 24 23 28-20 4-23 29-3-25-23-29 20-4 23-28"
        />
        <path d="m30 29 9 9m22 0 9-9M30 69l9-9m22 0 9 9" />
      </>
    ),
  },
] as const;
const heart = {
  motif: "heart",
  color: "#843e39",
  art: (
    <path
      fill="currentColor"
      d="M50 73C36 60 23 53 24 41c1-15 19-17 26-5 7-12 25-10 26 5 1 12-12 19-26 32Z"
    />
  ),
} as const;

export type ListMotif = (typeof bindings)[number]["motif"] | typeof heart.motif;

function automatic(title: string, favorite = false) {
  if (favorite) return heart;
  const motif = bindings.find(({ match }) => match.test(title));
  if (motif) return motif;
  let hash = 0;
  for (const char of title.trim())
    hash = (Math.imul(hash, 31) + char.codePointAt(0)!) >>> 0;
  return bindings[hash % bindings.length];
}

const colors = {
  jade: "#134f47",
  navy: "#203c5c",
  berry: "#723c52",
  amber: "#804521",
  olive: "#4b5939",
  violet: "#514369",
};
export function bindingFor(
  title: string,
  favorite = false,
  appearance?: ListAppearance | null,
) {
  const selected =
    bindings.find((x) => x.motif === appearance?.motif) ??
    automatic(title, favorite);
  const color =
    appearance?.color && appearance.color !== "auto"
      ? colors[appearance.color]
      : selected.color;
  const texture =
    appearance?.binding === "stars"
      ? {
          backgroundImage: "radial-gradient(#eac98288 1px, transparent 1.4px)",
          backgroundSize: "18px 21px",
        }
      : appearance?.binding === "leather"
        ? {
            backgroundImage:
              "repeating-linear-gradient(100deg,#0002 0 3px,transparent 3px 8px)",
          }
        : {};
  return { ...selected, cover: { backgroundColor: color, ...texture } };
}

export function Bookplate({
  title,
  appearance,
  favorite = false,
}: {
  title: string;
  appearance?: ListAppearance | null;
  favorite?: boolean;
}) {
  const binding = bindingFor(title, favorite, appearance);
  return (
    <div aria-hidden="true" className={styles.cloth} style={binding.cover}>
      <svg
        viewBox="0 0 120 154"
        stroke="currentColor"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 24q12 0 12-12h72q0 12 12 12v106q-12 0-12 12H24q0-12-12-12Z" />
        <path
          fill="currentColor"
          stroke="none"
          d="M60 17q1 8 7 9-6 1-7 9-1-8-7-9 6-1 7-9M60 119q1 8 7 9-6 1-7 9-1-8-7-9 6-1 7-9"
        />
        <path d="M29 26h17m28 0h17m-62 102h17m28 0h17" />
        <g
          transform="translate(60 77) scale(.76) translate(-50 -50)"
          strokeWidth="2"
        >
          {binding.art}
        </g>
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(60 77) scale(${side} 1)`}>
            <path d="M-4 39Q-50 22-30-30" />
            <path
              fill="currentColor"
              stroke="none"
              d="M-29-30q-3-10 9-14-1 11-9 14m-5 13q-9-5-7-16 9 9 7 16m0 7q-1-10 10-15-2 11-10 15m-1 16q-10-6-9-17 9 6 9 17m4 9q-5-10 3-18 4 9-3 18m4 7q-13-1-15-12 11 4 15 12m10 9q-9-6-6-16 9 6 6 16m5 5q-14 4-19-6 12-2 19 6"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function CatalogueScene() {
  return (
    <div className={styles.art} aria-hidden="true">
      <svg viewBox="0 0 300 218" strokeLinejoin="round" strokeLinecap="round">
        <path
          fill="#ffda89"
          d="M85 18a32 32 0 1 0 30 44Q75 58 85 18M210 13q2 14 12 16-10 2-12 16-2-14-12-16 10-2 12-16M32 66l3 8 6 2-6 2-3 8-3-8-6-2 6-2Z"
        />
        <path fill="#38645a" d="M0 99q37-27 87-2 64 36 102 12t111 109H0Z" />
        <path
          fill="#092c2d"
          d="M0 122l14 11 14-37 15 37-7-2 18 37 22-40 60 65 88-18 15-36 14 31-5-2 13 23 10-22 22 49H0Z"
        />
        <g stroke="#edc785" strokeWidth="2">
          <path fill="#bb6337" d="M59 130h171v88H59Z" />
          {[0, 1, 2].map((n) => (
            <g key={n} transform={`translate(${66 + n * 54} 137)`}>
              <path fill="#78412d" d="M0 0h50v36H0Zm0 40h50v35H0Z" />
              <path fill="#ffe0a0" d="M12 8h26v9H12Zm0 40h26v9H12Z" />
              <path fill="none" d="M18 23q7 10 14 0m-14 40q7 10 14 0" />
            </g>
          ))}
          <path fill="#855032" d="M52 123h185v8H52Z" />
          <path fill="#a04930" d="M116 108h96v15h-96Z" />
          <path fill="#407463" d="M108 92h94v15h-94Z" />
          <path
            fill="#ffdea4"
            stroke="none"
            d="M110 95h83v9h-83Zm15 16h85v9h-85Z"
          />
          <path fill="#855032" d="M147 42a7 7 0 1 1 14 0Z" />
          <path fill="#ffdb86" d="M130 54h48l-7 35h-34Z" stroke="#bd8352" />
          <path
            d="M154 54v35M131 89h46v3h-46ZM127 54l20-13h14l20 13Z"
            fill="#a95530"
          />
        </g>
      </svg>
      <svg viewBox="0 0 260 218" strokeLinejoin="round" strokeLinecap="round">
        <path
          fill="#ffda89"
          d="M35 30q2 14 12 16-10 2-12 16-2-14-12-16 10-2 12-16M191 29l3 8 6 2-6 2-3 8-3-8-6-2 6-2Z"
        />
        <g transform="translate(119 9) scale(1.48)">
          <Tail d="M39 106C83 97 48 51 71 51Q82 51 82 64" />
          <path
            fill="#102829"
            stroke="#e6cf9f"
            strokeWidth="1.65"
            d="M-30 94l8-28 4-14h36l4 14 8 28Z"
          />
          <FrontBib />
          <FrontCollar />
          <g transform="rotate(7 0 57)">
            <FrontPortrait smiling />
          </g>
        </g>
        <g stroke="#edc785" strokeWidth="2">
          <path fill="#4c7561" d="M42 165v-34h155v34Z" />
          <path fill="#b5633c" d="M42 165v-24h66l6-8h31l5 8h47v24Z" />
          <path fill="#ffdfa0" d="M42 164v-14h42l6-9h36l6 9h65v14Z" />
          <path fill="#80422a" d="M30 156h178v62H30Z" />
          <path fill="#a85a32" d="M36 162h166v49H36Z" />
          <path fill="#724025" d="M89 173h60v27H89Z" />
          <path fill="#ffda89" d="M97 180h44v13H97Z" />
          <path stroke="#8e522e" d="M107 186h24" />
        </g>
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(119 153) scale(${side} 1)`}>
            <path
              fill="#102829"
              stroke="#e6cf9f"
              strokeWidth="2"
              d="M32-46Q60-31 61-1H32Q33-24 26-26"
            />
            <path
              fill="#f5e6bf"
              stroke="#bb9658"
              strokeWidth="1.4"
              d="M30 3c0-21 32-21 32 0q0 9-16 9T30 3Z"
            />
            <path stroke="#bc995e" strokeWidth="1.5" d="M40 11V5m11 6V5" />
          </g>
        ))}
      </svg>
    </div>
  );
}
