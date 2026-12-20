import Link from "next/link";
import MastIcon from "@/components/layout/MastIcon";
import {
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Tail,
} from "@/components/ui/BookshopCat";
import { PostageArt } from "./PostageArt";
import type { Stamp } from "./contactFields";
import styles from "./receipt.module.css";

function Letter({ stamp }: { stamp: Stamp }) {
  return (
    <g>
      <rect
        x="132"
        y="175"
        width="176"
        height="90"
        rx="2"
        fill="#fff1cc"
        stroke="#d49855"
        strokeWidth="2"
      />
      <path d="M139 182h162v76H139Z" fill="none" stroke="#ca9854" />
      <g transform="translate(237 187) scale(.94)">
        <path
          d="M-3-3H44V32H-3Z"
          fill="#e0be83"
          stroke="#fffaf1"
          strokeWidth="3"
          strokeDasharray="3 3"
        />
        <PostageArt kind={stamp} width={41} />
      </g>
      <g
        className={styles.postmark}
        stroke="#345557"
        strokeWidth="1.6"
        fill="none"
      >
        <circle cx="226" cy="203" r="15" />
        <circle cx="226" cy="203" r="11" />
        <path fill="#345557" d="M226 196q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7Z" />
        {[-5, 0, 5].map((y) => (
          <path
            key={y}
            d="M168 203q5-4 10 0t10 0t10 0t10 0M244 203q5-4 10 0t10 0"
            transform={`translate(0 ${y})`}
          />
        ))}
      </g>
      <path stroke="#b77f48" strokeWidth="2" d="M181 232h78m-78 10h54" />
    </g>
  );
}

function ReceivingCat({ stamp }: { stamp: Stamp }) {
  return (
    <g>
      <g transform="translate(220 35) scale(1.56)">
        <Tail d="M40 135Q80 143 76 97C74 65 101 74 94 88" />
        <path
          fill="#102829"
          stroke="#edd29b"
          strokeWidth="1.6"
          d="M-47 144Q-69 96-22 65L-17 50H17L22 65Q69 96 47 144Z"
        />
        <FrontBib />
        <FrontCollar />
        <g className={styles.bow}>
          <FrontPortrait smiling />
        </g>
      </g>
      <Letter stamp={stamp} />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(220 221) scale(${side} 1)`}>
          <path
            d="M88-33Q103-18 102-1Q101 19 76 20L73-5Q86-7 88-18Z"
            fill="#102829"
            stroke="#e0c493"
            strokeWidth="2"
          />
          <path
            d="M78-5C48-11 44 19 68 20L78 20Q85 9 78-5Z"
            fill="#f5e6bf"
            stroke="#b59061"
            strokeWidth="1.5"
          />
          <path stroke="#bd945b" strokeWidth="1.6" d="M55 3l7 1m-8 6 7 1" />
        </g>
      ))}
    </g>
  );
}

function NightPost({ stamp }: { stamp: Stamp }) {
  return (
    <svg
      className={styles.art}
      viewBox="0 0 440 300"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M49 266v-78a171 171 0 0 1 342 0v78Z"
        fill="#18384d"
        stroke="#e8bb71"
        strokeWidth="2"
      />
      <path
        d="M57 266v-78a163 163 0 0 1 326 0v78"
        fill="none"
        stroke="#6e958f"
      />
      <path
        d="M58 186q41-48 98-22l48 20 51-3q69-61 127-8v92H58Z"
        fill="#3b6b61"
      />
      <path
        d="M58 213l29-25 16 13 32-18 52 36h120l45-9 16-15 14 10v61H58Z"
        fill="#092f34"
      />
      <path
        d="M75 215v6m9-6v6m12-6v6m9-6v6m255-6v6m10-6v6"
        stroke="#f3b967"
        strokeWidth="4"
      />
      <g fill="#ffe1a3">
        <path d="M125 95a22 22 0 1 0 25 29Q119 123 125 95Z" />
        <path d="M220 30l5 10-5 10-5-10ZM44 118l5 12-5 12-5-12ZM398 117l5 12-5 12-5-12Z" />
        <path
          className={styles.star}
          d="M322 91Q323 106 335 109Q323 112 322 127Q321 112 309 109Q321 106 322 91Z"
        />
        <circle cx="151" cy="76" r="3" />
        <circle cx="283" cy="59" r="2.5" />
        <circle cx="88" cy="147" r="2.5" />
        <circle cx="350" cy="132" r="2.5" />
        <circle cx="63" cy="78" r="2" />
        <circle cx="370" cy="64" r="3" />
      </g>
      <ReceivingCat stamp={stamp} />
      <path
        fill="#a65334"
        stroke="#f3ca83"
        strokeWidth="2"
        d="M26 266H414V274H26Z"
      />
      <path stroke="#c69856" strokeWidth="1.5" d="M46 281h348" />
    </svg>
  );
}

export default function Receipt({
  stamp,
  onWrite,
}: {
  stamp: Stamp;
  onWrite: () => void;
}) {
  return (
    <div className={styles.receipt}>
      <div className={styles.scene}>
        <NightPost stamp={stamp} />
      </div>
      <div className={styles.note}>
        <div className={styles.seal} aria-hidden="true">
          <svg viewBox="0 0 60 60" fill="none" strokeLinecap="round">
            <circle cx="30" cy="30" r="28" fill="#a34b30" />
            <circle cx="30" cy="30" r="23" stroke="#ffd58f" strokeWidth="1.5" />
            <path
              d="M18 30l8 8 16-17"
              stroke="#fff4cd"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h1 tabIndex={-1}>お手紙を受け取りました</h1>
        <p>
          お問い合わせありがとうございます。
          <br />
          内容を確認し、
          <wbr />
          必要に応じて返信します。
        </p>
        <Link href="/" className={styles.home}>
          <MastIcon item="/" />
          ホームへ戻る
        </Link>
        <button type="button" onClick={onWrite}>
          <MastIcon item="/blog" />
          別のお問い合わせを書く
        </button>
      </div>
    </div>
  );
}
