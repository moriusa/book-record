import {
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Tail,
} from "@/components/ui/BookshopCat";
import styles from "./guide.module.css";

function Librarian() {
  return (
    <g
      transform="translate(265 91) scale(1.6)"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Tail length={133.5} d="M30 102C89 110 58 34 87 34c17 0 12 20 5 21" />
      <path
        fill="#102829"
        stroke="#e6cf9f"
        strokeWidth="1.6"
        d="M-47 107Q-46 79-23 65l4-13h38l4 13q22 13 24 42Z"
      />
      <FrontBib />
      <FrontCollar />
      <g className={styles.reader}>
        <g transform="rotate(-8 0 54)">
          <FrontPortrait />
          <g fill="none" stroke="#e8ba69" strokeWidth="1.7">
            <circle cx="-14" cy="37" r="10.5" />
            <circle cx="14" cy="37" r="10.5" />
            <path d="M-3.5 37q3.5-3 7 0m-28-2-5-2m54 2 5-2" />
          </g>
        </g>
      </g>
      <path
        fill="#a64e31"
        stroke="#f1bc6e"
        d="M-68 93q35-7 68 5 33-12 68-5l9 35q-41-5-77 5-36-10-77-5Z"
      />
      <path
        fill="#ffedc1"
        stroke="#bea16e"
        d="M-60 86q35-4 60 9 25-13 60-9l11 36q-40-4-71 6-31-10-71-6Z"
      />
      <path
        fill="none"
        stroke="#c2955c"
        d="M0 95v33m-63-12q31-3 56 5m14 0q25-8 56-5M-45 100l25 2m-27 4 36 3m24-5 30-3m-31 9 22-2"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`} stroke="#ad884e">
          <path fill="#f5e6bf" d="M20 89c0-17 22-17 22 0q0 6-11 6t-11-6Z" />
          <path d="M27 94v-4m8 4v-4" />
        </g>
      ))}
    </g>
  );
}

const spineHeights = [48, 58, 52, 42, 56, 51, 61];

function Shelves() {
  return (
    <>
      <path fill="#092b2a" d="M0 0h128v246H0Z" />
      {[0, 80, 160].map((y, row) => (
        <g key={y} transform={`translate(0 ${y})`}>
          {spineHeights.map((_, i) => {
            const h = spineHeights[(i + row * 2) % spineHeights.length];
            return (
              <g key={i} transform={`translate(${7 + i * 17} ${72 - h})`}>
                <rect
                  width="15"
                  height={h}
                  rx="2"
                  fill={
                    ["#315551", "#894c36", "#82653e", "#396762", "#38495a"][
                      (i + row * 3) % 5
                    ]
                  }
                />
                <path
                  stroke="#d3ac68"
                  strokeWidth="1.5"
                  d={`M2 6h11M2 ${h - 6}h11`}
                />
                <path fill="#d7b775" d="m7.5 12 3 5-3 5-3-5Z" />
              </g>
            );
          })}
          <path fill="#735236" d="M0 72h128v8H0Z" />
          <path stroke="#be9256" strokeWidth="2" d="M0 73h128" />
        </g>
      ))}
    </>
  );
}

export default function GuideDesk() {
  return (
    <svg className={styles.desk} viewBox="0 0 520 316" aria-hidden="true">
      <defs>
        <clipPath id="guide-window">
          <path d="M149 245V130a111 111 0 0 1 222 0v115Z" />
        </clipPath>
        <path id="guide-spark" d="M0-9Q1-1 7 0 1 1 0 9-1 1-7 0-1-1 0-9Z" />
      </defs>
      <g opacity=".75">
        <g id="guide-shelves">
          <Shelves />
        </g>
        <use href="#guide-shelves" transform="translate(520 0) scale(-1 1)" />
      </g>
      <path
        fill="#0d3934"
        stroke="#d7aa66"
        strokeWidth="2"
        d="M143 242V130a117 117 0 0 1 234 0v112Z"
      />
      <g clipPath="url(#guide-window)">
        <path fill="#213856" d="M140 15h240v240H140Z" />
        <path fill="#ffda8b" d="M222 49a23 23 0 1 0 22 28 25 25 0 0 1-22-28Z" />
        <g fill="#ffde9e">
          <use href="#guide-spark" x="182" y="110" />
          <use href="#guide-spark" x="276" y="54" />
          <use href="#guide-spark" x="333" y="100" />
          <path d="m278 51 51-23-43 22Z" />
          <circle cx="245" cy="36" r="2" />
          <circle cx="303" cy="78" r="2.2" />
          <circle cx="216" cy="115" r="1.8" />
          <circle cx="253" cy="85" r="1.6" />
        </g>
        <path fill="#446777" d="M133 112l56 37 54-14 30 21 98-42v95H135Z" />
        <path fill="#498076" d="M135 148q87 0 127 33 52-36 125-28v78H135Z" />
        <path
          fill="#163f3c"
          d="M146 140l22 50h-12l24 47h-48Zm210-9 22 47h-10l24 47h-70l23-47h-11ZM167 203l23-21 25 21v45h-48Z"
        />
        <path fill="#f6c574" d="M179 206h7v9h-7Zm14 0h7v9h-7Z" />
      </g>
      <path
        fill="none"
        stroke="#ac8047"
        strokeWidth="3"
        d="M149 245V130a111 111 0 0 1 222 0v115M149 167h222"
      />
      <path fill="#705038" d="M0 240h520v76H0Z" />
      <path fill="#966b43" d="M0 245h520v54H0Z" />
      <path stroke="#e0af63" strokeWidth="2" d="M0 299h520m-520 7h520" />
      <g>
        <path fill="#ffe499" opacity=".17" d="M62 165h83l55 100H11Z" />
        <path fill="#f4c471" d="M98 113h10v144H98ZM60 264q4-16 43-16t42 16Z" />
        <path fill="#f8cf79" d="M47 170q1-49 56-49t56 49Z" />
        <path fill="#ffe8a8" d="M79 171q2-39 24-50 22 11 24 50Z" />
        <path fill="#955331" d="M44 166h118v7H44Zm14 96h90v6H58Z" />
        <path stroke="#ffd984" strokeWidth="2" d="M137 173v30" />
        <circle cx="137" cy="205" r="5" fill="#ffc872" />
      </g>
      <Librarian />
      {["#0a3936", "#b05936", "#21374a"].map((color, i) => (
        <g key={color} transform={`translate(${390 + i * 10} ${278 - i * 22})`}>
          <path
            fill="#f5dfad"
            stroke={color}
            strokeWidth="5"
            d={`M${110 - 10 * i} 0H12a11 11 0 0 1 0-22h${98 - 10 * i}`}
          />
          <path
            stroke="#b49058"
            strokeWidth="1.5"
            d={`M12-11h${95 - 10 * i}`}
          />
        </g>
      ))}
    </svg>
  );
}
