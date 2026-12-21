import { CatCollar, Head } from "@/components/ui/BookshopCat";

export function StarOrbit() {
  return (
    <svg viewBox="0 0 200 138" fill="none" aria-hidden="true">
      <g stroke="#d8b378">
        <circle cx="100" cy="69" r="62" />
        <circle cx="100" cy="69" r="57" strokeDasharray="1 5" />
        <ellipse
          cx="100"
          cy="69"
          rx="99"
          ry="32"
          transform="rotate(-21 100 69)"
        />
      </g>
      <circle cx="100" cy="69" r="53" fill="var(--night)" />
      <path
        fill="#ffda87"
        d="M25 30Q26 42 35 44 26 46 25 58 24 46 15 44 24 42 25 30M170 81Q171 96 182 98 171 100 170 115 169 100 158 98 169 96 170 81"
      />
      <circle cx="30" cy="115" r="5" fill="#ffda87" />
      <circle cx="170" cy="23" r="7" fill="#d97242" stroke="#f2cf88" />
    </svg>
  );
}

export function Logbook() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 10v22q8-2 17 3 9-5 17-3V10M20 30q-5-5-13-4V6q8-1 13 4 5-5 13-4v20q-8-1-13 4Zm0-20v20" />
      <path
        fill="var(--copper)"
        stroke="none"
        d="M26 10q1 5 5 6-4 1-5 7-1-6-5-7 4-1 5-6"
      />
      <path stroke="#b98443" d="m11 13 5 1m-5 4 5 1" />
    </svg>
  );
}

export function AtlasCat() {
  const tailTip = "Q87 91 91 84C96 76 109 83 103 93Q96 106 78 106";
  return (
    <svg
      viewBox="0 0 220 145"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill="#ffda87"
        d="M27 10a16 16 0 1 0 19 19Q24 30 27 10M74 15q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10M194 18q1 10 8 12-7 1-8 11-1-10-8-11 7-2 8-12"
      />
      <g fill="#102829" stroke="#e6cf9f" strokeWidth="1.8">
        <path d="M50 106C26 106 15 96 24 76Q40 44 84 48 111 51 126 45L157 59Q169 80 157 106Z" />
        <path
          d="M118 81q12 10 30 11l27 3v11h-53q-14-4-15-13"
          strokeWidth="1.3"
        />
      </g>
      <path
        fill="#f5e6bf"
        d="M145 66l14 6-2 22-10-2 3-6-5 2ZM163 106l2-12h11q12 0 13 9l-1 3Z"
      />
      <path stroke="#be9964" d="M181 106v-4m-6 4v-4" />
      {/* The back and tail share one silhouette. Only the inner curl crosses the flank. */}
      <path fill="#f5e6bf" d={`M78 91${tailTip}Q82 98 78 91Z`} />
      <path
        fill="none"
        stroke="#e6cf9f"
        strokeWidth="1.4"
        d={`M40 74Q32 91 56 91H78${tailTip}`}
      />
      <CatCollar
        band="M121 56Q137 72 160 63l3 10q-29 11-48-8Z"
        x={151}
        y={81}
      />
      <g transform="translate(141 45) rotate(-14) scale(-1 1) translate(-493 -282)">
        <Head collar={false} />
      </g>
      <g stroke="#edbf76" strokeWidth="1.7">
        <path fill="#a54c30" d="M201 107H27a8 8 0 0 0 0 16h174Z" />
        <path fill="#38675d" d="M9 124h195a8 8 0 0 1 0 16H9Z" />
      </g>
      <path
        fill="#f6dfae"
        d="M199 111H32a4 4 0 0 0 0 8h167Zm-188 17h189a4 4 0 0 1 0 8H11Z"
      />
      <path stroke="#c49755" d="M38 115h144M21 132h133" />
    </svg>
  );
}
