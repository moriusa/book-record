const ink = "#102829";
const cream = "#f5e6bf";
const gold = "#efc77d";
const ribbon = "#c65739";

// Anchor the face and the band independently. The bell hangs vertically even
// when the cat tilts its head.
export function CatCollar({
  band,
  x,
  y,
}: {
  band: string;
  x: number;
  y: number;
}) {
  return (
    <g>
      <path fill={ribbon} d={band} />
      <path stroke="#a94c2f" strokeWidth="2.4" d={`M${x} ${y - 5}v5`} />
      <circle
        cx={x}
        cy={y}
        r="3.5"
        fill={gold}
        stroke="#b57838"
        strokeWidth=".65"
      />
    </g>
  );
}

// Keep the portrait in the original 600 × 450 book-window coordinates.
// Poses move the whole head, including the white blaze, cheek and collar.
export function Head({
  asleep = false,
  collar = true,
}: {
  asleep?: boolean;
  collar?: boolean;
}) {
  return (
    <g>
      <path
        fill={ink}
        stroke="#e6cf9f"
        strokeWidth="1.4"
        d="M476 269l2-22 16 14q7-1 12 2l20-15-3 30q5 16-10 26l-26 2q-21-3-23-23l9-4Z"
      />
      <path fill="#b9785b" d="M480 254l8 9-8 2zm31 12 11-10-2 17Z" />
      <path
        fill={cream}
        d="M465 285l9-4q7-5 9-14 2 15 12 19l13 5-12 1 6 4-11 6 11 5-14-1q-20-3-23-21Z"
      />
      <path fill="#e4a29a" d="M463 282l7-2-3 6Z" />
      {asleep ? (
        <path
          stroke={gold}
          strokeWidth="2.5"
          fill="none"
          d="M488 277q5 6 12 2"
        />
      ) : (
        <>
          <path fill={gold} d="M487 277q8-7 14 3-10 3-14-3Z" />
          <ellipse cx="491" cy="277" rx="1.6" ry="3.4" fill={ink} />
        </>
      )}
      <path
        fill="none"
        stroke="#bd9358"
        d="M489 288Q503 285 515 288M488 292Q502 292 512 298"
      />
      {collar && (
        <>
          <path fill={ribbon} d="M485 307q18 3 30-7l3 7q-14 10-35 7Z" />
          <circle cx="488" cy="317" r="4" fill={gold} />
        </>
      )}
    </g>
  );
}

// Server-side SVG rasterizers can ignore pathLength. For poses used on
// social cards, supply the measured path length in viewBox units as well.
export function Tail({
  d,
  rim = 16,
  length = 100,
}: {
  d: string;
  rim?: number;
  length?: number;
}) {
  return (
    <g fill="none">
      <path d={d} stroke="#dbc596" strokeWidth={rim} />
      <path d={d} stroke={ink} strokeWidth="14" />
      <path
        d={d}
        pathLength={length}
        stroke={cream}
        strokeWidth="14"
        strokeDasharray={`${length * 0.16} ${length}`}
        strokeDashoffset={-length * 0.84}
      />
    </g>
  );
}

function Bib() {
  return (
    <path
      fill={cream}
      d="M488 302l14 5q-1 14-9 26l-4 11-1-5-6 19q-9-11-1-29Z"
    />
  );
}

export function Paw() {
  return <path fill={cream} d="M0 0Q0-9 11-9H16L18 0Z" />;
}

function SittingCat({ reaching = false }: { reaching?: boolean }) {
  return (
    <>
      <Tail
        d={
          reaching
            ? "M534 388c37 5 23-55 48-55 14 0 14 17 5 21"
            : "M529 390c31-2 42 11 28 29-10 13-24 7-20-2"
        }
      />
      {reaching && (
        <g>
          <path
            fill={ink}
            stroke={cream}
            strokeWidth="1.5"
            d="M490 321q-23 16-46-20l-12 9q18 47 58 34Z"
          />
          <path fill={cream} d="M431 311c-12-18 3-25 14-10l3 5-14 10Z" />
        </g>
      )}
      <path
        fill={ink}
        stroke="#e6cf9f"
        strokeWidth="1.4"
        d="M513 304c4 14 36 34 36 63q0 23-15 29h-59q-3-7 7-9l-2-28q-7-14 0-29l7-24Z"
      />
      <Bib />
      <path fill="none" stroke="#e9ce95" d="M525 358q-20 5-17 26m-17-30 2 34" />
      <g transform="translate(475 396)">
        <Paw />
      </g>
      <path fill={cream} d="M495 396q1-7 11-7l7 7Z" />
      <CatCollar
        band="M485 302Q503 307 514 297q4 6 5 12-13 10-36 7 0-7 2-14Z"
        x={490}
        y={321}
      />
      <Head collar={false} />
    </>
  );
}

// A closed book seen from the foot. The boards overhang the page block.
function Volume({ color }: { color: string }) {
  return (
    <g>
      <path fill={color} d="M10 0H152V3H149V15H152V18H10A9 9 0 0 1 10 0Z" />
      <path fill={cream} d="M13 3H149V15H13Q6 9 13 3Z" />
      <path stroke="#c4a577" d="M14 9H148" />
      <path stroke={gold} fill="none" d="M8 3Q2 9 8 15" />
    </g>
  );
}

function Reach() {
  return (
    <>
      <g transform="translate(421 396)">
        <Volume color="#b45c40" />
      </g>
      <g transform="translate(411 414)">
        <Volume color="#487064" />
      </g>
      <SittingCat reaching />
      <path
        className="cat-star"
        fill={gold}
        d="M421 250q2 17 15 19-13 2-15 19-2-17-15-19 13-2 15-19"
      />
      <path
        fill={gold}
        d="M555 250l2 8 6 2-6 2-2 8-2-8-6-2 6-2ZM575 285l1 5 4 1-4 1-1 5-1-5-4-1 4-1Z"
      />
    </>
  );
}

function Nap() {
  return (
    <>
      <path fill={ink} d="M33 78Q38 22 103 22c40 0 61 38 36 56Z" />
      <path fill={cream} stroke="#bd9b65" d="M19 78q-1-10 14-10h25l8 10Z" />
      <Tail d="M145 58q5 17-24 17H87" />
      <CatCollar
        band="M62 30Q73 52 46 64q4 6 11 8C79 62 88 41 79 24Q70 26 62 30Z"
        x={65}
        y={71}
      />
      <g transform="translate(43 45) rotate(-34) translate(-493 -282)">
        <Head asleep collar={false} />
      </g>
    </>
  );
}

export function FrontBib() {
  return <path fill={cream} d="M-14 64h28L9 85l-3-4-6 13-6-13-3 4Z" />;
}

function FrontPaw() {
  return (
    <>
      <path
        fill={cream}
        stroke="#b99963"
        d="M10 94c0-15 21-15 21 0q0 5-10 5t-11-5Z"
      />
      <path stroke="#b99963" d="M17 98v-4m7 4v-4" />
    </>
  );
}

function FrontSide({
  lifted = false,
  smiling = false,
}: {
  lifted?: boolean;
  smiling?: boolean;
}) {
  return (
    <g>
      <path fill="#b9785b" d="M24 13l-11 12 12 4Z" />
      {smiling ? (
        <path
          d="M7 39Q12 30 20 37"
          stroke={gold}
          strokeWidth="2.3"
          fill="none"
        />
      ) : (
        <>
          <path fill={gold} d="M6 39q6-10 15-5-4 10-15 5Z" />
          <ellipse cx="13" cy="36" rx="2.4" ry="4.1" fill={ink} />
        </>
      )}
      <path fill="none" stroke="#bd9358" d="M12 47q14-4 27-3M12 51q15 0 24 4" />
      <path fill="none" stroke={ink} strokeWidth="1.3" d="M0 51q2 5 7 2" />
      {!lifted && <FrontPaw />}
    </g>
  );
}

export function FrontMarkings({
  smiling = false,
  hideLeftPaw = false,
  hideRightPaw = false,
}: {
  smiling?: boolean;
  hideLeftPaw?: boolean;
  hideRightPaw?: boolean;
}) {
  return (
    <>
      <path
        fill={cream}
        d="M0 25Q3 42 24 46l-7 2 6 4-5 1 2 3Q0 69-20 56l2-3-5-1 6-4-7-2Q-3 42 0 25Z"
      />
      <path fill="#cf8071" d="M-4 46h8l-4 5Z" />
      <FrontSide lifted={hideLeftPaw} smiling={smiling} />
      <g transform="scale(-1 1)">
        <FrontSide lifted={hideRightPaw} smiling={smiling} />
      </g>
    </>
  );
}

function Peek({ searching = false }: { searching?: boolean }) {
  return (
    <>
      <Tail
        rim={searching ? 17 : 16}
        d={
          searching
            ? "M121 88Q148 88 153 58C158 26 181 30 179 48"
            : "M121 102q36-3 34-35c-2-33 30-29 23-9"
        }
      />
      {!searching && (
        <g transform="translate(19 96)">
          <Volume color="#275349" />
        </g>
      )}
      <g transform="translate(95 0)">
        <path
          fill={ink}
          stroke={searching ? "#e6cf9f" : undefined}
          strokeWidth={searching ? 2.5 : 1}
          d={
            searching
              ? "M-37 97Q-37 79-22 66l4-14h36l4 14 6 7Q31 72 33 62L45 66Q46 89 30 97Z"
              : "M-37 96Q-36 77-22 66l4-14h36l4 14q14 11 15 30Z"
          }
        />
        <FrontBib />
        <FrontCollar />
        <path
          fill={ink}
          stroke={searching ? "#e6cf9f" : undefined}
          strokeWidth={searching ? 2.5 : 1}
          d={
            searching
              ? "M-30 38Q-31 20-28 6Q-27 3-24 6L-11 19Q0 16 11 19L24 6Q27 3 28 6Q31 20 30 38C34 72-34 72-30 38Z"
              : "M-30 38l2-34 17 16q11-3 22 0L28 4l2 34C37 73-37 73-30 38Z"
          }
        />
        <FrontMarkings hideLeftPaw={searching} />
        {searching && (
          <g className="cat-lens">
            <path d="M25 48L54 79" stroke="#9b542f" strokeWidth="9" />
            <path d="M25 48L54 79" stroke={gold} strokeWidth="4" />
            <circle
              cx="13"
              cy="36"
              r="17"
              fill="#8edac6"
              fillOpacity=".23"
              stroke={gold}
              strokeWidth="3"
            />
            <path
              className="lens-glint"
              d="M3 30q2-4 7-6"
              fill="none"
              stroke={cream}
              strokeWidth="2"
            />
            <path
              fill={cream}
              stroke="#b99963"
              d="M30 66c-7-6 6-20 13-12l4 6-11 10Z"
            />
          </g>
        )}
      </g>
    </>
  );
}

function ReadingCat() {
  return (
    <>
      <Tail d="M119 128C162 138 137 68 156 61Q169 56 169 71" />
      <path
        fill={ink}
        stroke="#e6cf9f"
        strokeWidth="1.6"
        d="M61 68Q49 90 43 117L30 133H130Q148 101 99 63L92 54Z"
      />
      <path fill={cream} d="M58 76L86 65L73 110L70 101L63 114Q53 99 58 76" />
      <path
        fill="none"
        stroke="#dcbf89"
        d="M91 93L82 126M123 101Q101 101 106 128"
      />
      <CatCollar
        band="M92 52Q76 68 59 67q-4 7-6 15 27 0 47-19Z"
        x={65}
        y={85}
      />
      <g transform="translate(68 48) rotate(-22) translate(-493 -282)">
        <Head collar={false} />
      </g>
      <path fill="#ae5435" d="M4 121H116L124 143H0Z" />
      <path
        fill={cream}
        d="M8 108Q42 106 58 123Q82 106 110 108L118 138Q83 133 59 142Q39 133 3 138Z"
      />
      <path
        fill="none"
        stroke="#bc9555"
        strokeWidth="1.5"
        d="M58 123L59 142M4 133Q35 129 55 138M64 138Q92 129 117 133"
      />
      <path fill={ribbon} d="M77 129L86 127L90 148L85 145L81 149Z" />
      <g stroke="#ad8040" strokeWidth="1.5">
        <g transform="translate(32 117) rotate(7)">
          <Paw />
        </g>
        <g transform="translate(74 117) rotate(-7)">
          <Paw />
        </g>
        <path d="M39 114v3m5-2v3m38-5v3m5-4v3" />
      </g>
      <path
        fill={gold}
        d="M18 49Q19 60 26 61Q19 62 18 73Q17 62 10 61Q17 60 18 49M122 19l3 7 5 2-5 2-3 7-2-7-6-2 6-2Z"
      />
    </>
  );
}

function CurledCat() {
  return (
    <>
      <path
        fill={ink}
        stroke="#e6cf9f"
        strokeWidth="1.6"
        d="M24 114C14 38 97 10 147 58C179 90 150 139 110 139H46Q26 136 24 114Z"
      />
      <path stroke="#d6b47b" fill="none" d="M124 74Q89 56 87 108" />
      <path fill={cream} d="M84 99Q65 98 60 118Q72 122 98 124Z" />
      <CatCollar
        band="M56 80Q64 104 94 106q-2 9-8 12Q56 114 46 92q2-8 10-12Z"
        x={74}
        y={119}
      />
      <g transform="translate(84 87) rotate(206) scale(1 -1) translate(-493 -282)">
        <Head asleep collar={false} />
      </g>
      <Tail d="M153 95C170 138 77 165 31 119C18 106 22 91 32 87" rim={17} />
      <g transform="translate(94 121) rotate(-9)">
        <Paw />
      </g>
      <path
        fill={gold}
        className="cat-star"
        d="M128 5Q129 20 140 22Q129 24 128 39Q127 24 116 22Q127 20 128 5Z"
      />
      <path fill={gold} d="M155 26l2 6 5 2-5 2-2 6-2-6-5-2 5-2Z" />
    </>
  );
}

// A curious cat leaning over the top edge of the contents page.
function ContentsCat() {
  return (
    <>
      <g className="contents-charm">
        <path fill={ribbon} d="M15 0h13v54l-6.5-5-6.5 5Z" />
        <path stroke={gold} strokeWidth="1.8" d="M21.5 48V66" />
        <path
          fill={gold}
          d="M21.5 60q2 15 13 18-11 3-13 19-2-16-13-19 11-3 13-18Z"
        />
      </g>
      <g fill={ink} stroke="#e6cf9f" strokeWidth="2">
        <path d="M55-5Q49 27 29 51Q22 59 37 64Q55 55 73 20L109 24Q129 45 139 34Q145 28 136 18L119-6Z" />
        <path fill={cream} d="M31 49Q21 56 26 64Q31 71 39 64L45 58Z" />
        <path
          fill={cream}
          d="M126 39Q136 45 141 36Q145 31 140 25Q129 25 126 39Z"
        />
      </g>
      <path
        fill={ink}
        stroke="#e6cf9f"
        strokeWidth="1.6"
        d="M68-5Q70 7 66 17M118-5L115 28"
      />
      <path fill={cream} d="M75-2h30l-2 22-28-1Z" />
      <path
        fill="none"
        stroke="#b99963"
        strokeWidth="1.6"
        d="M27 65l3-4m2 6 3-5m79-11 2-4m2 2 2-4"
      />
      <CatCollar
        band="M64 25Q64 14 67 7q27-3 51 10l-3 17Q86 20 64 25Z"
        x={73}
        y={14}
      />
      <g transform="translate(91 54) rotate(194) scale(1.23) translate(0 -35)">
        <FrontPortrait />
      </g>
    </>
  );
}

export function FrontCollar() {
  return (
    <CatCollar
      band="M-21 54Q0 64 21 54q2 6 2 12-23 11-46 0 0-6 2-12Z"
      x={0}
      y={76}
    />
  );
}

export function FrontPortrait({ smiling = false }: { smiling?: boolean } = {}) {
  return (
    <>
      <path
        fill={ink}
        stroke="#e6cf9f"
        strokeWidth="1.8"
        d="M-30 38Q-31 20-28 6Q-27 3-24 6L-11 19Q0 16 11 19L24 6Q27 3 28 6Q31 20 30 38C34 72-34 72-30 38Z"
      />
      <FrontMarkings hideLeftPaw hideRightPaw smiling={smiling} />
    </>
  );
}

function WelcomeCat() {
  return (
    <>
      <circle
        cx="160"
        cy="74"
        r="69"
        fill="none"
        stroke={gold}
        strokeWidth="1.5"
      />
      <circle cx="160" cy="74" r="64" fill="#f4ce86" />
      <g className="welcome-bow">
        <g transform="translate(160 10) scale(1.15)">
          <path fill={ink} d="M-45 93Q-41 75-22 66l4-14h36l4 14q19 9 23 27Z" />
          <path fill={cream} d="M-15 62h30L0 89Z" />
          <FrontCollar />
          <FrontPortrait />
        </g>
      </g>
      <path
        fill={ribbon}
        stroke={ink}
        strokeWidth="2"
        d="M85 96Q125 91 160 110Q195 91 235 96v40Q191 131 160 148Q129 131 85 136Z"
      />
      <path
        fill={cream}
        stroke={ink}
        strokeWidth="2"
        d="M90 90Q124 86 160 107Q196 86 230 90v39Q193 126 160 143Q127 126 90 129Z"
      />
      <path
        fill="none"
        stroke="#bc8c48"
        strokeWidth="1.5"
        d="M160 109v32M96 123Q123 122 154 134M166 134Q197 122 224 123"
      />
      <path fill="#b96a36" d="M186 106q1 7 6 9-5 2-6 9-1-7-6-9 5-2 6-9" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(160 0) scale(${side} 1)`}>
          <path
            fill={cream}
            stroke={ink}
            strokeWidth="2"
            d="M30 97C27 80 54 78 54 94Q54 102 43 103T30 97Z"
          />
          <path stroke="#ad8e59" strokeWidth="1.5" d="M38 102v-5m8 5v-5" />
        </g>
      ))}
    </>
  );
}

function FarewellCat() {
  return (
    <>
      <path
        d="M132 138a68 68 0 1 1 56 0"
        fill="none"
        stroke={gold}
        strokeWidth="1.5"
      />
      <circle cx="160" cy="76" r="62" fill="#f4ce86" />
      <path fill={ink} d="M158 21q1 9 8 11-7 2-8 11-1-9-8-11 7-2 8-11" />
      <g transform="translate(151 43) scale(.96)">
        <path fill={ink} d="M-34 99q-1-21 13-31l4-17h35l4 14 8 8 5 26Z" />
        <path fill={cream} d="M-16 62h32L8 86l-3-4-5 12-5-12-3 4Z" />
        <g className="farewell-wave">
          <path fill={ink} d="M18 70Q37 76 39 42L52 44Q54 86 29 94Z" />
          <path
            fill={cream}
            stroke={ink}
            strokeWidth="2.5"
            d="M38 48C30 28 60 23 53 48Z"
          />
          <path stroke="#ac8853" strokeWidth="1.5" d="M42 33v5m6-5v5" />
        </g>
        <CatCollar
          band="M-21 57Q2 63 20 51q3 6 3 12-20 13-45 6-1-6 1-12Z"
          x={0}
          y={76}
        />
        <g transform="rotate(-9 0 54)">
          <FrontPortrait />
        </g>
        <path
          fill={cream}
          stroke={ink}
          strokeWidth="2"
          d="M-31 98q0-19 19-11 7 4 5 11Z"
        />
      </g>
      <path stroke={gold} strokeWidth="2" d="M82 138h156m-143 5h130" />
    </>
  );
}

function NightOrnaments() {
  return (
    <>
      {[0, 1].map((side) => (
        <g
          key={side}
          transform={side ? "translate(320 0) scale(-1 1)" : undefined}
          fill={gold}
        >
          <path d="M54 48q1 13 9 15-8 2-9 15-1-13-9-15 8-2 9-15M78 26q1 7 5 8-4 1-5 8-1-7-5-8 4-1 5-8" />
          <circle cx="24" cy="79" r="2" />
          <circle cx="77" cy="86" r="1.7" />
          <path d="M83 128Q58 110 31 112q23-5 52 16M73 120q-16-18-16-26 13 7 16 26M62 120q-21-5-31 3 17 3 31-3" />
        </g>
      ))}
    </>
  );
}

export function KeeperCat() {
  return (
    <>
      <Tail length={114.8} d="M140 125C190 130 167 75 201 75Q219 75 216 92" />
      <g transform="translate(38 134)">
        <Volume color="#376254" />
      </g>
      <g transform="translate(51 152)">
        <Volume color="#ad5136" />
      </g>
      <path
        fill={ink}
        stroke="#ecd195"
        strokeWidth="1.6"
        d="M73 134Q58 124 74 93L87 79 92 60H130L134 84Q168 127 149 134Z"
      />
      <g transform="translate(111 9) scale(1.1)">
        <FrontBib />
      </g>
      <CatCollar band="M88 70Q111 80 134 76l2 10q-29 6-51-5Z" x={111} y={94} />
      <g transform="translate(111 9) rotate(8 0 49) scale(1.1)">
        <FrontPortrait />
      </g>
      <g fill="none" stroke="#bb9d6a" strokeWidth="1.5">
        <path d="M91 100v31m37-29 3 29M76 111q10 4 8 18m63-18q-10 4-8 18" />
      </g>
      <g transform="translate(111 29) scale(1.03 1.07)">
        <FrontPaw />
        <g transform="scale(-1 1)">
          <FrontPaw />
        </g>
      </g>
      <g className="keeper-key" fill="none" stroke="#f6cf7e" strokeWidth="3.5">
        <circle cx="111" cy="183" r="9" />
        <path d="M111 193v20m0-3h10v-5h-4m-10-9h8" />
        <path
          d="M106 141h10v33q-5 6-10 0Z"
          fill={ribbon}
          stroke="#a64d30"
          strokeWidth="1"
        />
        <circle cx="111" cy="173" r="1.8" fill="#f6cf7e" stroke="none" />
      </g>
      <path
        fill="#ffdc94"
        d="M58 21q1 11 8 13-7 2-8 13-1-11-8-13 7-2 8-13M191 40q1 9 7 10-6 1-7 10-1-9-7-10 6-1 7-10"
      />
    </>
  );
}

function NavigatorCat() {
  return (
    <>
      <g fill="none" stroke="#c29e65" strokeWidth="1">
        <ellipse
          cx="175"
          cy="116"
          rx="155"
          ry="56"
          transform="rotate(-28 175 116)"
        />
        <path d="M49 47l45 13 33-39m105 13 42 37 37-12" />
      </g>
      <g fill={gold}>
        <circle cx="49" cy="47" r="3" />
        <circle cx="127" cy="21" r="3" />
        <circle cx="232" cy="34" r="3" />
        <circle cx="311" cy="59" r="3" />
        <path d="M94 46q2 12 10 14-8 2-10 14-2-12-10-14 8-2 10-14M274 57q2 12 10 14-8 2-10 14-2-12-10-14 8-2 10-14M74 98a19 19 0 1 0 17 26q-25 0-17-26" />
      </g>
      <Tail d="M211 173q37 4 47-27c12-43 51-33 45-10q-2 11-15 10" />
      <g transform="translate(172 3) scale(1.42)">
        <path
          fill={ink}
          stroke={gold}
          strokeWidth="1.2"
          d="M-48 119q-10-19 25-56l4-12h36l4 17q41 32 27 51Z"
        />
        <FrontBib />
        <CatCollar band="M-23 51Q0 64 21 58l1 11q-24 5-47-6Z" x={-15} y={70} />
        <g transform="rotate(10 0 52)">
          <FrontPortrait />
        </g>
      </g>
      <g transform="translate(170 165)">
        <circle r="58" fill="#b7863c" stroke="#f5daa0" strokeWidth="2" />
        <circle r="52" fill="#fff0c9" stroke={ink} strokeWidth="2" />
        <circle
          r="46"
          fill="none"
          stroke="#9a672b"
          strokeWidth="5"
          strokeDasharray="1 5"
        />
        <path fill="#e0bc7b" d="M0-44 7-7 44 0 7 7 0 44-7 7-44 0-7-7Z" />
        <g className="quiz-needle">
          <path fill={ink} d="M-30 30-9-9 30-30 9 9Z" />
          <path fill={ribbon} d="M-9-9 30-30 9 9Z" />
          <circle r="6" fill={gold} stroke={ink} strokeWidth="2" />
        </g>
      </g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(170 0) scale(${side} 1)`}>
          <g transform="translate(25 6) scale(1.27)">
            <FrontPaw />
          </g>
          <path
            fill={gold}
            d="M92 173q1 14 10 16-9 2-10 16-1-14-10-16 9-2 10-16"
          />
        </g>
      ))}
    </>
  );
}

// The journal's reader holds a folded broadsheet at the windowsill.
function NewspaperCat() {
  return (
    <>
      <Tail d="M136 131q40 3 37-33t16-28q5 3 3 10" />
      <path
        fill={ink}
        stroke={cream}
        d="M50 140q-4-50 24-74l5-12h36l4 14q29 19 31 72Z"
      />
      <g transform="translate(96 4)">
        <FrontBib />
      </g>
      <CatCollar
        band="M76 55Q97 65 117 58q3 5 4 12-24 10-48-4 0-6 3-11Z"
        x={96}
        y={79}
      />
      <g transform="translate(98 3) rotate(7 0 40)">
        <path
          fill={ink}
          stroke={cream}
          d="M-30 38l2-34 17 16q11-3 22 0L28 4l2 34C37 73-37 73-30 38Z"
        />
        <FrontMarkings hideLeftPaw hideRightPaw />
      </g>
      <path fill="#ba935d" d="M23 77l66 16 68-16-8 64H31Z" />
      <path fill="#ffedbf" d="M24 74l65 15 66-15-8 64H32Z" />
      <path fill="#ead2a0" d="M89 89l66-15-8 64H89Z" />
      <path stroke="#b98f54" d="M89 89v49" />
      <g transform="translate(35 86) skewY(10)">
        <path fill={ink} d="M0 0h46v5H0ZM3 11h21v22H3Z" />
        <path fill={gold} d="M14 14l2 6 5 2-5 2-2 6-2-6-6-2 6-2Z" />
        <path
          stroke="#956735"
          strokeWidth="2"
          d="M29 13h16m-16 6h16m-16 6h16m-16 6h11"
        />
      </g>
      <path
        stroke="#956735"
        strokeWidth="2"
        d="M98 97l44-9m-44 16 43-8m-43 15 42-6m-42 13 41-4m-41 11 28-2"
      />
      <path
        fill={cream}
        stroke="#be995c"
        d="M28 94c-13 0-13 23 1 22s10-22-1-22ZM151 94c13 0 13 23-1 22s-10-22 1-22Z"
      />
      <path stroke="#be995c" d="M31 101l5 1m-5 5 5 1m112-7-5 1m5 5-5 1" />
    </>
  );
}

// Leaning out from the rankings, following a dangling star.
function Stargazer() {
  return (
    <>
      <path d="M17 -40v75" stroke={gold} />
      <path fill={gold} d="M17 31l4 10 10 4-10 4-4 11-4-11-10-4 10-4Z" />
      <path fill={ink} stroke={cream} d="M59 96q-5-33 22-40 41-12 47 40Z" />
      <path fill={cream} d="M74 65l12 28 9-29Z" />
      <g transform="translate(80 40) rotate(14) translate(-493 -282)">
        <Head />
      </g>
      <path
        stroke={cream}
        strokeWidth="17"
        fill="none"
        d="M68 75Q37 84 37 58"
      />
      <path stroke={ink} strokeWidth="14" fill="none" d="M69 75Q37 84 37 58" />
      <path fill={cream} d="M29 62q-2-14 8-14t8 14Z" />
      <g transform="translate(92 96)">
        <Paw />
      </g>
    </>
  );
}

function BookmarkCat() {
  return (
    <>
      <Tail d="M39 70C6 77 3 40 16 34Q25 29 30 38" />
      <path
        fill={ink}
        stroke="#e6cf9f"
        strokeWidth="1.6"
        d="M46 80Q29 80 29 64C29 44 53 36 76 43L110 44Q125 58 125 76L126 91H108L106 80Z"
      />
      <path
        fill="none"
        stroke="#dbc596"
        strokeWidth="1.3"
        d="M43 54Q66 48 63 74M55 75q7-2 15 0M80 61Q73 65 72 74M104 68Q108 75 108 91"
      />
      <path fill={cream} d="M82 56h26l-5 18-3-3-5 8-5-8-3 3Z" />
      <CatCollar
        band="M76 48Q95 56 113 47q5 5 7 11-23 13-46 0Z"
        x={95}
        y={68}
      />
      <g transform="translate(94 52) rotate(-5) scale(.88) translate(0 -57)">
        <FrontPortrait />
      </g>
      <g transform="translate(60 -16)">
        <FrontPaw />
      </g>
      <path
        fill={cream}
        stroke="#b99963"
        d="M108 89q9-3 18 0v5c0 12-18 12-18 0Z"
      />
      <path stroke="#b99963" d="M114 102v-5m6 5v-5" />
    </>
  );
}

export function RiversideCat() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path
        fill={ink}
        stroke={cream}
        strokeWidth="1.6"
        d="M22 101q-1-9 8-10l-2-20q-6-10 4-29l19-2Q72 59 77 81C83 98 113 98 121 77Q127 59 144 64L139 78Q136 77 134 84C125 109 94 115 69 101Z"
      />
      <path fill={cream} d="M30 46l10 3-6 23-2-6-3 4q-5-12 1-24Z" />
      <path stroke="#dbc596" fill="none" d="M40 72v20m20-19q-13 2-11 19" />
      <g transform="translate(30 26) scale(.72) rotate(8) translate(-493 -282)">
        <Head />
      </g>
      <g transform="translate(21 101)">
        <Paw />
      </g>
      <path
        fill={cream}
        d="M121 77Q127 58 144 63C156 67 151 82 140 79Q136 78 134 84Z"
      />
    </g>
  );
}

const views = {
  newspaper: "0 0 205 145",
  stargazer: "0 0 134 96",
  bookmark: "0 0 150 106",
  navigator: "0 0 340 228",
  keeper: "0 0 232 218",
  welcome: "0 0 320 150",
  farewell: "0 0 320 150",
  contents: "0 0 148 108",
  reading: "0 0 180 149",
  curled: "0 0 180 149",
  gaze: "0 0 600 450",
  reach: "394 226 214 218",
  nap: "0 0 161 84",
  peek: "0 0 190 120",
  search: "46 0 144 96",
};

export default function BookshopCat({ pose }: { pose: keyof typeof views }) {
  return (
    <svg
      aria-hidden="true"
      className={`bookshop-cat cat-${pose}`}
      viewBox={views[pose]}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {(pose === "welcome" || pose === "farewell") && <NightOrnaments />}
      {pose === "newspaper" && <NewspaperCat />}
      {pose === "stargazer" && <Stargazer />}
      {pose === "bookmark" && <BookmarkCat />}
      {pose === "navigator" && <NavigatorCat />}
      {pose === "keeper" && <KeeperCat />}
      {pose === "welcome" && <WelcomeCat />}
      {pose === "farewell" && <FarewellCat />}
      {pose === "contents" && <ContentsCat />}
      {pose === "reading" && <ReadingCat />}
      {pose === "curled" && <CurledCat />}
      {pose === "gaze" && <SittingCat />}
      {pose === "reach" && <Reach />}
      {pose === "nap" && <Nap />}
      {(pose === "peek" || pose === "search") && (
        <Peek searching={pose === "search"} />
      )}
    </svg>
  );
}
