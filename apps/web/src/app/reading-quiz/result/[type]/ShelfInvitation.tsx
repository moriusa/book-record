"use client";

import Link from "next/link";
import { RiArrowRightLine, RiLockLine } from "react-icons/ri";
import MastIcon from "@/components/layout/MastIcon";
import { useAuth } from "@/components/providers/AuthProvider";
import BookshopCat from "@/components/ui/BookshopCat";
import LoginButton from "@/components/ui/LoginButton";
import type { readingTypes } from "@/lib/readingQuiz";

type Slug = (typeof readingTypes)[number]["slug"];

const invitations = {
  "familiar-reader": [
    "何度も帰りたい一冊を、",
    "昔から好きな本を並べて、読み返した今の気持ちを感想に残せます。",
  ],
  "notebook-reader": [
    "心に残った一行を、",
    "好きな言葉も、そのときの気持ちも。本ごとに自分だけのメモを残せます。",
  ],
  "immersed-reader": [
    "まだ帰りたくない物語を、",
    "読み終えた日と、忘れたくない場面を記録して、いつでも物語の余韻に浸れます。",
  ],
  "close-reader": [
    "読み解いた一冊を、",
    "気になる伏線も、読後の発見も。一冊ごとに自分の言葉で書き残せます。",
  ],
  "wandering-reader": [
    "ふと出会った一冊を、",
    "書店で目に留まった本を、読みたい本として集めておけます。",
  ],
  "collecting-reader": [
    "発見をくれた本を、",
    "別の本とつながった瞬間のひらめきを、その一冊のメモに残せます。",
  ],
  "adventuring-reader": [
    "旅に誘う一冊を、",
    "旅してみたい場所が舞台の本を集めて、次に読む一冊を選べます。",
  ],
  "mapping-reader": [
    "問いが残った一冊を、",
    "読み終えた本に疑問をメモして、気になる参考文献も同じ棚に並べられます。",
  ],
} satisfies Record<Slug, [string, string]>;

function NightShelf() {
  return (
    <div className="invitation-window" aria-hidden="true">
      <svg viewBox="0 0 250 264" fill="var(--foil)">
        <path
          fill="none"
          stroke="currentColor"
          d="M14 244V128a111 111 0 0 1 222 0v116ZM20 194v-66a105 105 0 0 1 210 0v66"
        />
        <path d="M91 39a17 17 0 1 0 20 24q-23 0-20-24M152 44l3 10 8 3-8 3-3 10-3-10-8-3 8-3ZM204 115l2 7 6 2-6 2-2 7-2-7-6-2 6-2Z" />
        <circle cx="127" cy="39" r="1.8" />
        <circle cx="48" cy="137" r="2" />
        <circle cx="184" cy="77" r="2" />
        <path d="M7 191h236v4H7zm0 52h236v4H7Z" />
        {[
          "#b96248",
          "#699688",
          "#ebcb91",
          "#ad644a",
          "#518879",
          "#e4ab63",
          "#97524a",
          "#cca969",
          "#76a396",
          "#b86442",
          "#ebcb91",
          "#538778",
        ].map((color, i) => {
          const height = [44, 38, 42, 46, 37][i % 5];
          return (
            <g key={i} transform={`translate(${24 + i * 17} ${243 - height})`}>
              <rect width="15" height={height} rx="1" fill={color} />
              <g fill={i % 3 === 2 ? "#684537" : "#ffedbb"}>
                <path d="M2 4h11v1H2Z" />
                <rect x="2" y={height - 6} width="11" height="2" />
                {i % 2 ? (
                  <path d="M7.5 11l3 5-3 5-3-5Z" />
                ) : (
                  <path d="M6 11h3v13H6Z" />
                )}
              </g>
            </g>
          );
        })}
      </svg>
      <BookshopCat pose="reach" />
    </div>
  );
}

export default function ShelfInvitation({ slug }: { slug: Slug }) {
  const { user, isLoading } = useAuth();
  const [title, description] = invitations[slug];
  const search = <Link href="/books/search">本を探す</Link>;

  return (
    <aside className="quiz-shelf" aria-labelledby="invitation-title">
      <NightShelf />
      <div className="invitation-copy">
        <p className="invitation-brand">読書記録アプリ・つみほん</p>
        <h2 id="invitation-title">
          {title}
          <br />
          あなたの本棚へ。
        </h2>
        <p className="invitation-description">{description}</p>
        {user ? (
          <Link href="/books/search" className="quiz-primary">
            <MastIcon item="/bookshelf" />
            本を探して本棚に追加
            <RiArrowRightLine aria-hidden="true" />
          </Link>
        ) : isLoading ? (
          <button className="quiz-primary" disabled>
            ログイン状態を確認中…
          </button>
        ) : (
          <LoginButton
            className="quiz-primary"
            label={
              <>
                <MastIcon item="/bookshelf" />
                無料で本棚をつくる
                <RiArrowRightLine aria-hidden="true" />
              </>
            }
          />
        )}
        <p className="invitation-privacy">
          <RiLockLine aria-hidden="true" />
          {user
            ? "感想・メモは自分だけに表示"
            : "Googleでログイン・本棚は非公開"}
        </p>
        <div className="invitation-links">
          {user ? <Link href="/bookshelf">わたしの本棚</Link> : search}
          <Link href="/guides">つみほんの使い方</Link>
        </div>
      </div>
    </aside>
  );
}
