import {
  CatCollar,
  Head,
  Tail,
  FrontMarkings,
  FrontBib,
} from "../ui/BookshopCat";
import type { Genre } from "./JournalArt";

const fur = "#102829";
const cream = "#f5e6bf";
const edge = "#e6cf9f";

function Profile({
  x,
  y,
  tilt,
  asleep,
}: {
  x: number;
  y: number;
  tilt: number;
  asleep?: boolean;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${tilt}) scale(.8) translate(-497 -310)`}
    >
      <Head collar={false} asleep={asleep} />
    </g>
  );
}

// The lower leg meets the sock at (8,-10) and (19,-10) relative to the toe.
function GroundPaw({ x, y = 170 }: { x: number; y?: number }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      fill={cream}
      d="M0 0Q0-8 8-10H19Q18-5 19 0Z"
    />
  );
}

function Mitt({ x, y, tilt = 0 }: { x: number; y: number; tilt?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <path fill={cream} stroke="#bc9556" d="M8-7Q-9-10-9 0T8 7Z" />
      <path stroke="#bc9556" d="M-8-2h4m-4 5h4" />
    </g>
  );
}

function LadderClimber() {
  return (
    <>
      <Tail length={88.4} d="M250 146c39 12 51 3 54-18q2-16 12-12" />
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.5"
        d="M216 109Q188 107 169 91l-5 13q22 19 52 24Z"
      />
      <Mitt x={159} y={95} tilt={19} />
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.6"
        d="M229 170v-16q-19-11-25-32-6-13-5-30l23-3q4 18 23 29 18 11 15 38l1 14Z"
      />
      {/* The bib follows the breast from underneath the collar, behind the near leg. */}
      <path fill={cream} d="M199 92q-1 17 5 30l6-11 2 3 3-23Z" />
      <path stroke={edge} fill="none" d="M243 127q-24 5-3 28v5" />
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.5"
        d="M213 112q-12 11-35 11l2 14q38 0 50-19"
      />
      <Mitt x={171} y={131} tilt={-8} />
      <GroundPaw x={221} />
      <GroundPaw x={242} />
      <CatCollar
        band="M198 83Q210 89 223 86q0 5 2 10-13 4-27-2-1-5 0-11Z"
        x={205}
        y={101}
      />
      <Profile x={209} y={91} tilt={16} />
    </>
  );
}

function FeatherChaser() {
  return (
    <>
      <Tail length={79.5} d="M264 150q34 11 40-16t15-19" />
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.6"
        d="M217 170l-1-34q-5-13 7-35l24-1c2 17 40 29 24 70Z"
      />
      <path fill={cream} d="M222 100l16 4-11 28-3-7-7 6q-2-14 5-31Z" />
      <GroundPaw x={209} />
      <path fill="none" stroke={edge} d="M229 138l-1 22" />
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.6"
        d="M233 119Q207 122 184 87l-11 8q21 46 66 44"
      />
      <Mitt x={174} y={84} tilt={57} />
      <CatCollar
        band="M222 95Q236 99 248 96q0 5 2 10-14 4-31 0 1-6 3-11Z"
        x={227}
        y={112}
      />
      <Profile x={234} y={103} tilt={16} />
    </>
  );
}

function SandWatcher() {
  return (
    <>
      <Tail length={78.4} d="M275 146q32-2 30-32c-1-19-13-17-15-9" />
      {/* One side-on silhouette, including the paw, with the far leg tucked behind. */}
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.6"
        d="M175 170q0-12 12-13l16-1-2-18 9-5 12 1q29-13 50-8 27 6 17 44Z"
      />
      <path fill={cream} d="M201 138l21-4-8 19-4-5-7 8Z" />
      <path fill={cream} d="M175 170q0-12 12-13l7-.45q-3 6 0 13.45Z" />
      <path
        stroke={edge}
        fill="none"
        d="M194 156.55Q222 158 231 144M262 138q-16 3-12 22q-7-1-11 2"
      />
      <CatCollar
        band="M200 134Q211 136 221 128q2 3 2.5 8-10 9-23.5 8-1-5 0-10Z"
        x={206}
        y={149}
      />
      <Profile x={207} y={140} tilt={-5} />
    </>
  );
}

function PageTurner() {
  return (
    <>
      <Tail length={63.1} d="M271 139q20 2 25-17t22-8" />
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.6"
        d="M209 170l2-39q-1-9 3-17v-12l26-5q0 12 7 17 15 5 31 19 14 14 5 37Z"
      />
      <path fill={cream} d="M214 110h20l-10 29-3-6-10 2q-1-12 3-21Z" />
      <path
        fill="none"
        stroke={edge}
        d="M225 140l-5 20M270 138q-23 1-19 22h-8"
      />
      <GroundPaw x={201} />
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.6"
        d="M227 125q-18 14-50 13l-1 14q42 8 61-11"
      />
      <Mitt x={169} y={144} tilt={4} />
      <CatCollar
        band="M241 96Q230 105 213 105q-1 5 0 9 18 1 29-9 0-5-1-9Z"
        x={219}
        y={119}
      />
      <Profile x={227} y={108} tilt={-10} />
    </>
  );
}

function LibrarySentinel() {
  return (
    <>
      <path
        fill={cream}
        d="M187 141h106v9H187Zm9 9h88v12h-88Zm-12 12h111v8H184Z"
      />
      <path fill="#b3925d" d="M194 150h92v3h-92Zm0 10h92v3h-92Z" />
      <Tail length={79.8} d="M261 129q43-6 42 16t15 15" />
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.6"
        d="M215 141l2-38q-7-14 6-28h23q5 16 20 30 15 14 6 36Z"
      />
      <path fill={cream} d="M221 76l14 7-12 29-2-7-4 3-0.3-5Q210 89 221 76Z" />
      <path
        fill="none"
        stroke={edge}
        d="M226 109v22m18-27v27m15-22q-12 4-7 22"
      />
      <GroundPaw x={207} y={141} />
      <GroundPaw x={225} y={141} />
      <CatCollar
        band="M222 71Q234 75 248 72q0 5 2 10-16 6-34 1 2-7 6-12Z"
        x={227}
        y={89}
      />
      <Profile x={235} y={79} tilt={10} />
    </>
  );
}

function LensInspector() {
  return (
    <>
      <Tail length={80.4} d="M260 152q38 10 45-16t12-19" />
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.6"
        d="M225 170v-10l-4-24q-9-11-9-27l16-14q19 11 31 25 22 18 14 50Z"
      />
      <path fill={cream} d="M212 110l17-8-4 22-4-4-1 7Z" />
      <path stroke={edge} fill="none" d="M234 136l2 24m23-30q-20 2-13 26" />
      <GroundPaw x={217} />
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.6"
        d="M229 117q-9 15-45 19l3 14q41-1 53-22"
      />
      <Mitt x={178} y={145} tilt={-14} />
      <CatCollar
        band="M209 105Q220 101 228 92q5 1 8 6-8 13-24 17-2-4-3-10Z"
        x={217}
        y={118}
      />
      <Profile x={220} y={108} tilt={-27} />
    </>
  );
}

function TeaDreamer() {
  return (
    <>
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.6"
        d="M187 170v-10l15-3q11-47 62-42 27 4 33 31 6 24-24 24Z"
      />
      <GroundPaw x={179} />
      <GroundPaw x={198} />
      <CatCollar
        band="M217 127Q221 144 202 153q1 4 6 6 22-11 18-37Z"
        x={215}
        y={155}
      />
      <Profile x={215} y={151} tilt={-45} asleep />
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.5"
        d="M283 133q19 22-19 22h-31v15h37q47 0 22-39"
      />
      <path fill={cream} d="M241 155h-11a7.5 7.5 0 0 0 0 15h11q-5-8 0-15Z" />
    </>
  );
}

function ShopGreeter() {
  return (
    <>
      <Tail length={60.2} d="M263 156q41 9 48-22" />
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.6"
        d="M210 170q-10-17 7-35 3-24 25-26 20 0 24 25 18 19 6 36Z"
      />
      <path fill={cream} d="M222 170q0-8 8-10h4q8 2 8 10Z" />
      <path
        fill={fur}
        stroke={edge}
        strokeWidth="1.6"
        d="M258 122q18 4 21-14l14-2q4 35-34 40"
      />
      <Mitt x={285} y={99} tilt={84} />
      <g transform="translate(239 59) scale(.9)">
        <FrontBib />
      </g>
      <CatCollar
        band="M221 109Q240 115 257 106q3 5 3 11-19 11-40 3-1-5 1-11Z"
        x={239}
        y={128}
      />
      <g transform="translate(239 59) scale(.9) rotate(-6 0 63)">
        <path
          fill={fur}
          stroke={edge}
          strokeWidth="1.8"
          d="M-30 38l2-34 17 16q11-3 22 0L28 4l2 34C37 73-37 73-30 38Z"
        />
        <FrontMarkings hideLeftPaw hideRightPaw />
      </g>
    </>
  );
}

const poses = {
  bookshelf: LadderClimber,
  "reading-log": FeatherChaser,
  "reading-habits": SandWatcher,
  "book-reviews": PageTurner,
  literature: LibrarySentinel,
  "reading-tools": LensInspector,
  "reading-life": TeaDreamer,
  tsumihon: ShopGreeter,
} satisfies Record<Genre["slug"], () => React.ReactElement>;

export default function GenreCat({ slug }: { slug: Genre["slug"] }) {
  const Pose = poses[slug];
  return <Pose />;
}
