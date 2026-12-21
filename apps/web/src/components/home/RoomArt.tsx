import BookshopCat, {
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Tail,
} from "../ui/BookshopCat";

export function MoonSprig() {
  return (
    <svg
      className="room-sprig"
      viewBox="0 0 184 40"
      fill="currentColor"
      aria-hidden="true"
    >
      {[false, true].map((reverse) => (
        <g
          key={String(reverse)}
          transform={reverse ? "translate(184) scale(-1 1)" : undefined}
        >
          <path fill="none" stroke="currentColor" d="M4 19Q44 36 70 17" />
          <path d="M16 23Q8 23 7 14Q15 16 16 23M25 26Q15 25 14 32Q23 33 25 26M32 26Q22 23 23 15Q31 18 32 26M42 26Q33 24 32 35Q40 33 42 26M50 25Q41 21 43 11Q51 16 50 25M58 23Q47 26 49 34Q57 31 58 23M63 21Q56 18 60 9Q65 15 63 21" />
          <circle cx="3" cy="19" r="2" />
          <circle cx="34" cy="12" r="2.6" />
          <circle cx="68" cy="27" r="2" />
        </g>
      ))}
      <path d="M92 5a15 15 0 1 0 13 23Q87 26 92 5M103 4q1 8 6 9-5 1-6 9-1-8-6-9 5-1 6-9" />
    </svg>
  );
}

export function MoonlitShop() {
  return (
    <svg className="room-bookshop" viewBox="0 0 300 172" aria-hidden="true">
      <g fill="#efcb89">
        <path d="M94 20a27 27 0 1 0 24 39Q86 58 94 20Z" />
        <path d="M110 21q1 9 7 10-6 1-7 10-1-9-7-10 6-1 7-10M37 54l3 6 4 2-4 2-3 6-2-6-4-2 4-2ZM225 42l2 5 4 2-4 2-2 6-2-6-4-2 4-2Z" />
        <circle cx="55" cy="29" r="1.6" />
        <circle cx="260" cy="80" r="1.7" />
        <circle cx="142" cy="44" r="1.5" />
      </g>
      <path
        fill="#366258"
        d="M0 86Q31 81 83 108T178 103Q196 102 244 137L300 161H0Z"
      />
      <path fill="#1e514a" d="M0 92Q62 129 125 117Q230 104 300 166H0Z" />
      <g fill="#082f2e">
        {[0, 29, 68, 214, 235, 256].map((x, i) => (
          <path
            key={x}
            transform={`translate(${x} 161) scale(${[1.26, 0.82, 0.55, 0.85, 0.51, 0.32][i]})`}
            d="M-18 0l10-20h-8l10-17h-6L0-72l12 35H6l10 17H8L18 0Z"
          />
        ))}
        <path d="M0 152q75-15 135-8t165 17v11H0Z" />
      </g>
      <g stroke="#e0bb79" strokeLinejoin="round">
        <path fill="#092f31" d="M86 148V99l48-31 48 31v49Z" />
        <path
          fill="#ae5236"
          d="M164 81V62h10v26ZM77 102l57-41 57 41H180l-46-32-46 32Z"
        />
        <path d="M119 148v-33h30v33m-69 0h109" fill="none" />
        <path
          fill="#f6dba1"
          d="M92 117h21v22H92ZM155 117h21v22h-21ZM125 120h18v16h-18Z"
        />
        <path
          fill="#9f5137"
          d="M81 103h106v8q-7 7-14 0-6 7-13 0-6 7-13 0-6 7-13 0-6 7-13 0-6 7-13 0-7 7-13 0-7 7-14 0Z"
        />
      </g>
      <path
        fill="#ffdf9e"
        d="M119 87q7-2 15 3 8-5 15-3v10q-7-2-15 2-8-4-15-2Z"
      />
      <path
        d="M134 90v9m-39 33v7m4-10v10m4-8v8m3-10 4 10m48-8v8m4-11v11m4-9v9m7-10-4 10"
        stroke="#77452b"
        strokeWidth="2"
      />
      <path
        d="M168 54q-1-12 13-15 15-3 12-15"
        stroke="#b0ccb0"
        fill="none"
        strokeDasharray="2 4"
        strokeLinecap="round"
        strokeWidth="2"
      />
    </svg>
  );
}

export function BookParcel() {
  return (
    <svg
      className="room-parcel"
      viewBox="0 0 264 172"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <g fill="#edc985">
        <path d="M78 31q1 13 9 14-8 1-9 14-1-13-9-14 8-1 9-14M190 32l3 6 5 2-5 2-3 7-2-7-5-2 5-2ZM43 67l2 5 4 2-4 2-2 5-2-5-4-2 4-2Z" />
        <circle cx="208" cy="26" r="1.7" />
        <circle cx="58" cy="22" r="1.5" />
        <circle cx="91" cy="72" r="1.6" />
      </g>
      <path d="M12 150h233" stroke="#bb965e" />
      <Tail d="M167 123Q202 132 207 95C213 48 244 61 235 78" />
      <g transform="translate(139 7)">
        <path
          fill="#102829"
          stroke="#e6cf9f"
          strokeWidth="1.6"
          d="M-47 113Q-47 79-22 65l5-12H17l5 12q30 12 31 52Z"
        />
        <FrontBib />
        <FrontCollar />
        <g className="room-parcel-face" transform="rotate(-8 0 56)">
          <FrontPortrait smiling />
        </g>
      </g>
      {/* Kraft paper folded back on either side of the two books. */}
      <path
        fill="#c78a4f"
        stroke="#f3ce87"
        d="M51 144l-28-27 21-20 29 18 107-2 25-13 35 32-36 15Z"
      />
      <path fill="#f2c479" d="m23 117 21-20 4 26Zm180 10 2-27 35 32Z" />
      <path fill="#edd19a" d="M39 150l16-8h146l20 8Z" />
      <g stroke="#0c3431" strokeWidth="1.5">
        <path fill="#488679" d="M72 123h126v22H72a11 11 0 0 1 0-22Z" />
        <path fill="#b85437" d="M71 103h121v21H71a10.5 10.5 0 0 1 0-21Z" />
      </g>
      <path
        fill="#ffe8b3"
        d="M75 107h114v13H75a6.5 6.5 0 0 1 0-13ZM76 128h119v13H76a6.5 6.5 0 0 1 0-13Z"
      />
      <path stroke="#c2985b" d="M86 114h103m-107 20h113" />
      <path
        fill="none"
        stroke="#f5d490"
        strokeWidth="2.5"
        d="M59 129c-26 8-31-17-17-12s9 32-20 24"
      />
      {[1, -1].map((side) => (
        <g key={side} transform={`translate(139 7) scale(${side} 1)`}>
          <path
            fill="#102829"
            stroke="#e6cf9f"
            strokeWidth="1.4"
            d="M33 76q8 13 1 24H15q-2-10 2-17"
          />
          <path
            fill="#f5e6bf"
            stroke="#b99963"
            d="M12 98C12 86 34 86 34 98Q34 104 23 104T12 98Z"
          />
          <path stroke="#b99963" fill="none" d="M19 103v-4m7 4v-4" />
        </g>
      ))}
    </svg>
  );
}

export function NightPost() {
  return (
    <div className="room-post" aria-hidden="true">
      <div className="room-stamp">
        <BookshopCat pose="reading" />
      </div>
      <svg
        viewBox="0 0 113 72"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M0 27q13-7 26 0t26 0m-52 9q13-7 26 0t26 0m-52 9q13-7 26 0t26 0" />
        <circle cx="80" cy="36" r="27" />
        <circle cx="80" cy="36" r="22" strokeDasharray="2 2" />
        <path
          d="M79 21a15 15 0 1 0 13 22Q76 41 79 21Zm11 1q1 7 5 8-4 1-5 8-1-7-5-8 4-1 5-8"
          fill="currentColor"
          stroke="none"
        />
      </svg>
    </div>
  );
}
