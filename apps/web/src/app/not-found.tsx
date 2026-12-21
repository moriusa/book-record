import Link from "next/link";
import MastIcon from "@/components/layout/MastIcon";
import {
  CatCollar,
  FrontBib,
  FrontPortrait,
} from "@/components/ui/BookshopCat";
import styles from "./not-found.module.css";

function WindowCat() {
  return (
    <>
      <g transform="translate(450 83) scale(1.7)">
        <path
          fill="#102829"
          stroke="#ffe6a6"
          strokeWidth="1.4"
          d="M-42 100Q-43 80-23 65l5-13h36l5 14q20 16 19 34Z"
        />
        <FrontBib />
        <CatCollar
          band="M-21 52Q0 64 21 57q3 6 2 12-23 8-46-6 0-6 2-11Z"
          x={-3}
          y={75}
        />
        <g className={styles.head}>
          <FrontPortrait smiling />
        </g>
      </g>
      <path
        d="M348 249h204v12H348Z"
        fill="#aa4f32"
        stroke="#f6cc85"
        strokeWidth="2"
      />
      <path d="M356 266h188" stroke="#e6ae63" strokeWidth="3" />
      <g fill="#f5e6bf" stroke="#b0814e" strokeWidth="1.8">
        <path d="M398 248c0-23 36-23 36 0q0 9-18 9t-18-9Z" />
        <path
          fill="#102829"
          stroke="#efce8d"
          d="M477 224q-3 15-2 36l30 1q1-18-6-30"
        />
        <path d="M475 256q15-6 30 0v9c0 20-30 20-30 0Z" />
        <path d="M410 256v-7m12 7v-7m63 12v7m10-7v7" />
      </g>
    </>
  );
}

function BookshopWindow() {
  return (
    <>
      <path
        d="M356 249V139a94 94 0 0 1 188 0v110"
        fill="#a35535"
        stroke="#efc47c"
        strokeWidth="3"
      />
      <path
        d="M365 249V139a85 85 0 0 1 170 0v110"
        fill="#f1b765"
        stroke="#ffe5a5"
        strokeWidth="3"
      />
      <path d="M367 249V158q83-96 166 0v91Z" fill="#ffdc91" />
      <path d="M450 54v13" stroke="#995232" strokeWidth="2" />
      <path
        d="M450 65q2 11 10 13-8 2-10 13-2-11-10-13 8-2 10-13"
        fill="#9c4c2d"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(450 248) scale(${side} 1)`}>
          <path fill="#9d4a32" d="M47 0v-67h16V0Z" />
          <path fill="#335b52" d="M63 0v-54h19V0Z" />
          <path
            stroke="#f8d895"
            strokeWidth="2"
            d="M50-61h10m-10 5h10m-10 47h10m7-37h11m-11 39h11"
          />
          <path fill="#ffdf92" d="m72-39 4 6-4 6-4-6Z" />
        </g>
      ))}
      <WindowCat />
    </>
  );
}

function Four({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 79)`}>
      <path
        fill="#f9dda0"
        fillRule="evenodd"
        d="M0 119 91 0h18v116h23v13h-23v28q0 10 20 10v6H56v-6q22 0 22-10v-28H0ZM15 116h63V34Z"
      />
      <path d="M93 16v76m0 40v27" stroke="#bb7e3c" strokeWidth="2" />
      <path d="M93 99q1 12 9 14-8 2-9 14-1-12-9-14 8-2 9-14" fill="#995036" />
    </g>
  );
}

function NightScene() {
  return (
    <svg
      className={styles.scene}
      aria-hidden="true"
      viewBox="0 0 900 340"
      preserveAspectRatio="xMidYMid slice"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        fill="#305951"
        d="M0 155Q86 141 202 222T472 259Q545 203 658 215T900 134V340H0Z"
      />
      <path
        fill="#1a4743"
        d="M0 195Q88 147 227 258T492 296Q563 271 705 235T900 195V340H0Z"
      />
      <path
        fill="#082d2c"
        d="M0 212q89-8 212 67 70 41 238 41t263-50q97-55 187-67v137H0Z"
      />
      <g fill="#ffdb89">
        <path d="M189 43a30 30 0 1 0 33 37q-40 6-33-37" />
        <path className={styles.comet} d="M718 35Q666 66 573 86q86-11 145-51" />
        <path d="M298 30q2 13 11 15-9 2-11 15-2-13-11-15 9-2 11-15M836 94q2 15 12 17-10 2-12 17-2-15-12-17 10-2 12-17" />
        {[
          [72, 91],
          [143, 62],
          [138, 139],
          [246, 50],
          [338, 90],
          [378, 39],
          [537, 48],
          [587, 132],
          [614, 39],
          [751, 73],
          [803, 87],
          [841, 45],
        ].map(([cx, cy]) => (
          <circle key={cx} cx={cx} cy={cy} r="2.4" />
        ))}
      </g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(450 0) scale(${side} 1)`}>
          <path
            d="M348 248l23-40h-12l18-32h-9l16-35 17 35h-10l19 32h-11l24 40Z"
            fill="#082d2c"
          />
          <path
            d="M292 272l21-31h-10l16-26h-9l13-27 14 27h-9l16 26h-10l22 31Z"
            fill="#082d2c"
          />
          <path
            fill="#edc884"
            d="M312 93q1 10 8 12-7 2-8 12-1-10-8-12 7-2 8-12M118 155l4 8-4 8-4-8Z"
          />
          <path
            stroke="#d1ad6f"
            strokeWidth="1.6"
            d="M19 300h101m12 0h9m-110 9h47M172 274h63"
          />
          <path
            fill="#d1ad6f"
            d="M150 300q32 0 58-16-8 11-58 16m13-3q9-15 26-16-11 11-26 16m16-3q17 6 34-1-19-4-34 1Z"
          />
        </g>
      ))}
      <path
        fill="#ffd78a"
        d="M450 284q2 13 12 16-10 3-12 16-2-13-12-16 10-3 12-16"
      />
      <Four x={182} />
      <Four x={586} />
      <BookshopWindow />
    </svg>
  );
}

export default function NotFound() {
  return (
    <section className={styles.page} aria-labelledby="missing-page">
      <NightScene />
      <div className={styles.message}>
        <h1 id="missing-page">
          <span className="sr-only">404　</span>ページが見つかりません
        </h1>
        <p>
          どうやら、看板猫の隠れ家に
          <wbr />
          迷い込んだようです。
        </p>
        <div className={styles.actions}>
          <Link href="/">
            <MastIcon item="/" />
            ホームへ戻る
          </Link>
          <Link href="/books/search">
            <MastIcon item="/books/search" />
            本を探す
          </Link>
        </div>
      </div>
    </section>
  );
}
