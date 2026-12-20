import Link from "next/link";
import { RiArrowRightLine, RiArrowRightSLine } from "react-icons/ri";
import MastIcon from "@/components/layout/MastIcon";
import {
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Tail,
} from "@/components/ui/BookshopCat";
import type { Guide } from "@/data/guides";
import styles from "./actions.module.css";

type Topic = Guide["icon"];

const destinations = {
  search: ["/books/search", "本を探す", ["ログイン前でも", "検索できます"]],
  barcode: [
    "/books/search",
    "本を探す",
    ["検索画面の", "「バーコードで追加」へ"],
  ],
  manual: [
    "/books/manual/register",
    "手動で追加する",
    ["ISBNのない本も", "登録できます"],
  ],
  edit: ["/bookshelf", "本棚を開く", ["記録を残したい", "一冊を選びます"]],
  list: [
    "/bookshelf/lists",
    "リストを開く",
    ["「新しいリストを作る」", "から始めます"],
  ],
  bookTen: [
    "/bookshelf",
    "本棚から本を選ぶ",
    ["本の詳細で", "「10選に追加」を選択"],
  ],
} satisfies Record<Topic, [string, string, string[]]>;

function WindowCat() {
  return (
    <svg
      aria-hidden="true"
      className={styles.window}
      viewBox="0 0 224 148"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill="#173d4a"
        stroke="#d2ab6c"
        strokeWidth="2"
        d="M35 136V87a77 77 0 1 1 154 0v49Z"
      />
      <path fill="none" stroke="#6c8c81" d="M41 136V87a71 71 0 1 1 142 0v49" />
      <path fill="#fada94" d="M65 44a12 12 0 1 0 13 18Q62 62 65 44Z" />
      <g fill="#ffdb8d">
        <path
          className={styles.star}
          d="M160 48q1 9 8 11-7 2-8 11-1-9-8-11 7-2 8-11Z"
        />
        <path d="M22 38l3 8 5 2-5 2-3 8-3-8-5-2 5-2ZM205 52l2 6 5 2-5 2-2 6-2-6-5-2 5-2Z" />
        <circle cx="83" cy="34" r="2" />
        <circle cx="104" cy="30" r="2" />
        <circle cx="138" cy="32" r="1.8" />
        <circle cx="169" cy="76" r="1.8" />
      </g>
      <path fill="#31655e" d="M41 92q16-15 39-2l50 14q36-24 53-14v43H41Z" />
      <path fill="#102d32" d="M41 106l22-17 18 16h58l18-10 26 14v25H41Z" />
      <path
        stroke="#f0bc70"
        strokeWidth="5"
        d="M55 108v5m9-5v5m91-4v6m10-6v6"
      />
      <g transform="translate(114 38)">
        <Tail d="M27 89C77 102 47 43 82 48q10 2 8 13" />
        <path
          fill="#102829"
          stroke="#e6cf9f"
          strokeWidth="2"
          d="M-43 96q0-20 21-31l3-12h38l3 12q21 11 21 31Z"
        />
        <FrontBib />
        <FrontCollar />
        <g className={styles.head}>
          <FrontPortrait />
        </g>
      </g>
      <path
        fill="#925032"
        stroke="#f0bd73"
        strokeWidth="2"
        d="M7 132h210v7H7Z"
      />
      <g stroke="#d7b579" strokeWidth="1.4">
        <path fill="#ac5537" d="M16 132V86h15v46Z" />
        <path fill="#37766e" d="M31 132V77h17v55Z" />
        <path fill="#775067" d="M49 128l10-41 15 4-10 41Z" />
        <path
          strokeWidth="2.5"
          d="M20 94h7m-7 30h7m8-38h9m-9 35h9m17-25 8 2m-15 23 8 2"
        />
      </g>
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={`translate(114 132) scale(${side} 1)`}
          stroke="#b99963"
        >
          <path fill="#f5e6bf" d="M13 0q0-11 11-11T35 0q0 6-11 6T13 0Z" />
          <path d="M20 5V1m7 4V1" />
        </g>
      ))}
    </svg>
  );
}

export default function GuideActions({ topic }: { topic: Topic }) {
  const [href, label, hint] = destinations[topic];
  return (
    <nav aria-label="次の操作" className={styles.actions}>
      <Link
        href={href}
        className={styles.tryGuide}
        aria-labelledby="guide-action"
        aria-describedby="guide-hint"
      >
        <WindowCat />
        <span>
          <span className={styles.title} id="guide-action">
            {label}
          </span>
          <span className={styles.hint} id="guide-hint">
            {hint.map((part) => (
              <span key={part}>{part}</span>
            ))}
          </span>
        </span>
        <span className={styles.arrow} aria-hidden="true">
          <svg className={styles.trail} viewBox="0 0 114 66" fill="#edcb85">
            <path d="M7 59Q67 50 94 16Q72 52 7 59ZM96 3q1 8 7 10-6 2-7 10-1-8-7-10 6-2 7-10ZM57 24l3 6-3 6-3-6Z" />
            <circle cx="84" cy="47" r="2.5" />
            <circle cx="27" cy="44" r="1.7" />
          </svg>
          <RiArrowRightLine />
        </span>
      </Link>
      <Link href="/guides" className={styles.more}>
        <MastIcon item="/guides" />
        ほかの使い方を見る
        <RiArrowRightSLine aria-hidden="true" />
      </Link>
      <Link href="/" className={styles.more}>
        <MastIcon item="/" />
        つみほんをはじめる
        <RiArrowRightSLine aria-hidden="true" />
      </Link>
    </nav>
  );
}
