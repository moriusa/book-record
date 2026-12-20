import Link from "next/link";
import MastIcon from "../layout/MastIcon";
import BookshopCat from "../ui/BookshopCat";
import BlogStart from "./BlogStart";
import type { Genre } from "./JournalArt";

const invitations = {
  bookshelf: [
    "積んだ本から、",
    "次の一冊を。",
    "手元の本をバーコードで登録。",
    "積読の本をひと目で見渡せます。",
  ],
  "reading-log": [
    "読み終えた今、",
    "気持ちを栞に。",
    "好きな場面や忘れたくない一行を、",
    "読んだ日と一緒に自分だけのメモに。",
  ],
  "reading-habits": [
    "少しずつ、",
    "読んだ日を重ねて。",
    "読み終えた日を記録しておくと、",
    "本と過ごした日々を振り返れます。",
  ],
  "book-reviews": [
    "気になる一冊を、",
    "忘れないうちに。",
    "題名や著者名で本を探して、",
    "次に読みたい本を自分の本棚へ。",
  ],
  literature: [
    "出会った作家の本を、",
    "ひと棚に。",
    "気になる作家の名前で検索して、",
    "読みたい作品を並べておけます。",
  ],
  "reading-tools": [
    "持ち歩ける、",
    "わたしの本棚。",
    "紙の本も電子書籍もひとつの本棚に。",
    "外出先でもスマホで蔵書を確認。",
  ],
  "reading-life": [
    "本屋での出会いを、",
    "手元の本棚に。",
    "読みたい本も、何度も読み返す本も。",
    "スマホでいつでも開ける本棚に。",
  ],
  tsumihon: [
    "好きな一冊から、",
    "本棚を育てよう。",
    "読みたい本を並べたり、",
    "読み終えた本に感想を添えたり。",
  ],
} satisfies Record<Genre["slug"], [string, string, string, string]>;

function ImprintStar() {
  return (
    <svg aria-hidden="true" viewBox="0 0 52 16">
      <path d="M1 8h33" stroke="currentColor" />
      <circle cx="2" cy="8" r="1.5" />
      <path d="M43 0q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8Z" />
    </svg>
  );
}

function BookConstellation() {
  return (
    <g fill="#f8d793">
      <path
        d="M87 33l22 2 21 11 21-11 22-2-5 31-20 2-18 10-18-10-20-2Zm43 13v30"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path d="M87 26q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7ZM173 24q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Z" />
      <path
        className="journal-book-star"
        d="M130 38q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8Z"
      />
      <g fill="#fff0c6">
        <circle cx="109" cy="35" r="2" />
        <circle cx="151" cy="35" r="2" />
        <circle cx="92" cy="64" r="2" />
        <circle cx="168" cy="64" r="2" />
        <circle cx="112" cy="66" r="1.6" />
        <circle cx="148" cy="66" r="1.6" />
        <circle cx="130" cy="76" r="2.6" />
      </g>
    </g>
  );
}

function ReadingCottage() {
  return (
    <g fill="var(--midnight)">
      <path
        fill="var(--leaf)"
        opacity=".65"
        d="M141 26c-8-9 17-9 7-20 15 10-10 14-7 20Z"
      />
      <path d="M109 74V51l13-14h24l12 14h-4v18Zm30-35V29h5v10Z" />
      <path fill="#b75e43" d="M122 37h24l12 14h-24Z" />
      <path
        fill="none"
        stroke="#f6ce89"
        strokeWidth="1.6"
        d="m106 53 16-16 13 15h22"
      />
      <path
        fill="#ffdf96"
        d="M119 67V57a3 3 0 0 1 6 0v10Zm18-12h4v6h-4Zm8 0h4v6h-4Z"
      />
      <path
        fill="var(--ridge)"
        d="M121 67c-40 11 53 5 5 27h20c24-21-50-16-23-27Z"
      />
    </g>
  );
}

function PocketSky() {
  return (
    <div className="journal-pocket-sky">
      <svg
        className="pocket-horizon"
        viewBox="0 0 360 60"
        preserveAspectRatio="none"
      >
        <path
          fill="var(--ridge)"
          d="M0 9q39-6 112 27 45 14 110 1 80-38 138-30v53H0Z"
        />
        <path
          fill="var(--sky)"
          d="M0 14q53 25 106 19 95 20 168-2 59-14 86-1v30H0Z"
        />
        <path fill="var(--midnight)" d="M0 19q96 26 176 27 89-3 184-27v41H0Z" />
      </svg>
      <svg
        className="pocket-west pocket-stars"
        viewBox="0 0 120 100"
        fill="#f8d793"
      >
        <g transform="translate(-28 13) scale(.68)">
          <BookConstellation />
        </g>
        <path d="M83 79q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8Z" />
        <circle cx="23" cy="65" r="1.6" />
        <circle cx="80" cy="18" r="1.5" />
        <circle cx="55" cy="78" r="1.3" fill="var(--leaf)" />
      </svg>
      <svg className="pocket-west" viewBox="0 68 120 94" fill="var(--midnight)">
        <path d="M31 73 23 94h5l-11 19h7l-13 19h17v11h6v-11h17l-13-19h7L34 94h5Z" />
        <path d="M60 99 51 121h5l-11 17h13v11h4v-11h13l-11-17h5Z" />
      </svg>
      <svg
        className="pocket-east pocket-stars"
        viewBox="0 0 120 100"
        fill="#f8d793"
      >
        <path d="M34 46Q58 32 97 24 59 35 34 49Zm-3-7q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Z" />
        <path d="M91 62q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7Z" />
        <circle cx="30" cy="84" r="1.5" />
        <circle cx="65" cy="56" r="1.4" fill="var(--leaf)" />
      </svg>
      <svg className="pocket-east" viewBox="0 68 120 94" fill="var(--midnight)">
        <path d="M102 84 93 106h5l-12 20h13v15h6v-15h12l-11-20h5Z" />
        <g transform="translate(-46 85) scale(.82)">
          <ReadingCottage />
        </g>
      </svg>
    </div>
  );
}

function ReadingSky() {
  return (
    <>
      <svg
        className="journal-constellation"
        viewBox="0 0 260 96"
        fill="#f8d793"
      >
        <BookConstellation />
        <path d="M39 44q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7Zm162 23q1 8 7 9-6 1-7 9-1-8-7-9 6-1 7-9Z" />
        <g fill="var(--leaf)">
          <circle cx="59" cy="26" r="1.6" />
          <circle cx="67" cy="77" r="1.3" />
          <circle cx="24" cy="91" r="1.6" />
          <circle cx="128" cy="23" r="1.3" />
          <circle cx="214" cy="34" r="1.8" />
          <circle cx="235" cy="58" r="1.2" />
        </g>
      </svg>
      <svg
        className="journal-hills"
        viewBox="0 0 260 94"
        fill="var(--midnight)"
      >
        <path
          fill="#f8d793"
          d="M77 10q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8Zm131 9 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"
        />
        <circle fill="var(--leaf)" cx="48" cy="32" r="1.8" />
        <circle fill="var(--leaf)" cx="163" cy="27" r="1.5" />
        <path fill="var(--ridge)" d="M0 43q46-12 103 25 97-49 157-28v54H0Z" />
        <path fill="var(--sky)" d="M0 57q70-25 173 14 45-22 87-21v44H0Z" />
        <path d="M0 52q80 31 131 14 68-21 129-6v34H0Z" />
        {[
          [22, 69, 1],
          [41, 72, 0.65],
          [64, 76, 0.48],
          [179, 62, 0.5],
          [224, 63, 0.72],
          [241, 66, 1.1],
        ].map(([x, y, scale]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${scale})`}
            d="M-2 0v-10h-11l8-13h-5l8-13h-4l6-15 6 15H2l8 13H5l8 13H2V0Z"
          />
        ))}
        <ReadingCottage />
      </svg>
    </>
  );
}

export default function BlogTsumihonCard({ genre }: { genre?: Genre }) {
  const slug = genre?.slug ?? "tsumihon";
  const [opening, closing, firstLine, secondLine] = invitations[slug];
  const log = slug === "reading-log";
  return (
    <section className="journal-invite" aria-labelledby="blog-tsumihon-title">
      <div className="journal-rest" aria-hidden="true">
        <PocketSky />
        <ReadingSky />
        <svg viewBox="0 0 240 180" fill="#f4cf86">
          <path d="M75 12a18 18 0 1 0 17 24q-23-1-17-24M43 26l3 10 8 3-8 3-3 10-3-10-8-3 8-3ZM173 24l2 7 6 2-6 2-2 7-2-7-6-2 6-2Z" />
          <circle cx="114" cy="18" r="2" />
          <circle cx="187" cy="53" r="2" />
          <path fill="#b35a3b" d="M213 116H41a12 12 0 0 0 0 24h172Z" />
          <path fill="#548478" d="M27 140h174a12 12 0 0 1 0 24H27Z" />
          <path
            fill="#ffedc5"
            d="M210 120H44a8 8 0 0 0 0 16h166ZM30 144h167a8 8 0 0 1 0 16H30Z"
          />
          <path stroke="#b4864a" d="M42 128h168M30 152h168" />
          <path fill="#bf5636" d="M155 128h14v48l-7-6-7 6Z" />
        </svg>
        <BookshopCat pose="bookmark" />
      </div>
      <div className="journal-invite-copy">
        <p className="journal-imprint">
          <ImprintStar />
          <span>読書記録アプリ</span>
          <strong>つみほん</strong>
          <ImprintStar />
        </p>
        <h2 id="blog-tsumihon-title">
          <span>{opening}</span>
          <span>{closing}</span>
        </h2>
        <p className="journal-invite-note">
          {firstLine}
          <br />
          {secondLine}
        </p>
        <BlogStart />
        <div className="journal-options">
          <Link href="/books/search">
            <MastIcon item="/books/search" />
            本を探す
          </Link>
          {log && (
            <Link href="/guides/edit-reading-record">
              <MastIcon item="/blog" />
              記録のつけ方
            </Link>
          )}
          <Link href="/guides">
            <MastIcon item="/guides" />
            使い方
          </Link>
          <Link href="/reading-quiz">
            <MastIcon item="/reading-quiz" />
            読書タイプ診断
          </Link>
        </div>
      </div>
    </section>
  );
}
