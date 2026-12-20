import Image from "next/image";
import type { ReactNode } from "react";
import { LuBookPlus } from "react-icons/lu";
import {
  RiAddLine,
  RiArrowDownSLine,
  RiArrowRightLine,
  RiBarcodeLine,
  RiBook2Line,
  RiCheckLine,
  RiCheckboxCircleFill,
  RiCheckboxFill,
  RiDownloadLine,
  RiEditLine,
  RiHeartLine,
  RiListCheck2,
  RiMore2Fill,
  RiQuillPenLine,
  RiSearchLine,
  RiStarFill,
  RiStarLine,
} from "react-icons/ri";
import type { Guide } from "@/data/guides";
import { filterOptions } from "@/components/ui/StatusStamp";
import ExampleScene from "./ExampleScene";
import styles from "./example.module.css";

type Example = Guide["sections"][number]["example"];

// Keep the illustrated hand on the edge of the target, clear of its text.
function Pointer() {
  return (
    <svg
      className={styles.pointer}
      viewBox="0 0 38 42"
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g stroke="#fff9ed" strokeWidth="5">
        <path d="M10 2v4M2 10l4 1m13-7-3 4" />
      </g>
      <path stroke="#ab4627" strokeWidth="2.2" d="M10 2v4M2 10l4 1m13-7-3 4" />
      <g transform="rotate(-27 18 24)" stroke="#71331d" strokeWidth="1.7">
        <path
          fill="#fff4d7"
          d="M11 35Q4 26 5 23q1-4 4-1l3 4V10a2.5 2.5 0 0 1 5 0v10a2.5 2.5 0 0 1 5 0v1a2.5 2.5 0 0 1 5 0v2q5-4 5 2 0 5-4 10Z"
        />
        <path fill="#d36c40" d="M10 34h19v6H10Z" />
      </g>
    </svg>
  );
}

function Target({ children }: { children: ReactNode }) {
  return (
    <span className={styles.target}>
      {children}
      <Pointer />
    </span>
  );
}

function NightBook() {
  return (
    <svg viewBox="0 0 54 76" className={styles.cover} aria-hidden="true">
      <path fill="#1f3955" d="M0 0h54v76H0Z" />
      <path
        fill="#ffe199"
        d="M15 8a8 8 0 1 0 9 10Q14 19 15 8ZM39 9l1 4 4 1-4 2-1 4-1-4-4-2 4-1ZM26 22l2 4-2 4-2-4Z"
      />
      <path fill="#59778d" d="m0 42 16-10 19 12 19-15v47H0Z" />
      <path fill="#102b35" d="M0 49h54v27H0Z" />
      <path
        fill="#ced6bb"
        d="M0 51h54v13h-4v-5a5 5 0 0 0-10 0v5h-4v-5a5 5 0 0 0-10 0v5h-4v-5a5 5 0 0 0-10 0v5H8v-5q0-5-8-5Z"
      />
      <path fill="#b74e32" d="M9 42h33l6 7H9Z" />
      <path
        stroke="#ffdc82"
        strokeWidth="3"
        strokeDasharray="4 2"
        d="M11 45h31"
      />
    </svg>
  );
}

function Shelf({
  manual = false,
  pick = false,
}: {
  manual?: boolean;
  pick?: boolean;
}) {
  return (
    <div className={styles.shelf} aria-hidden="true">
      <span className={styles.sunset} />
      <span className={pick ? styles.chosen : undefined}>
        {manual ? (
          <span className={styles.manual}>月の便り</span>
        ) : (
          <NightBook />
        )}
        {pick && <Pointer />}
      </span>
      <span className={styles.forest} />
    </div>
  );
}

function Method({ manual = false }: { manual?: boolean }) {
  return (
    <div className={styles.methods}>
      <span className={manual ? undefined : styles.chosen}>
        <RiBarcodeLine />
        バーコードで追加
        <RiArrowRightLine />
        {!manual && <Pointer />}
      </span>
      <span className={manual ? styles.chosen : undefined}>
        <RiEditLine />
        手動で追加
        <RiArrowRightLine />
        {manual && <Pointer />}
      </span>
    </div>
  );
}

function TenShelf({ count }: { count: number }) {
  return (
    <div className={styles.ten} aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} className={i < count ? styles.filled : undefined} />
      ))}
    </div>
  );
}

const add = (
  <Target>
    <LuBookPlus />
    本棚に追加
  </Target>
);

// These are annotated examples, never live controls or user data.
const examples: Record<Example, { caption: string; content: ReactNode }> = {
  search: {
    caption: "タイトル検索の例",
    content: (
      <>
        <div className={styles.tabs}>
          <strong>
            <RiBook2Line />
            タイトル
          </strong>
          <span>
            <RiQuillPenLine />
            著者名
          </span>
          <span>ISBN</span>
        </div>
        <div className={styles.search}>
          銀河鉄道の夜
          <Target>
            <RiSearchLine />
            検索
          </Target>
        </div>
      </>
    ),
  },
  detail: {
    caption: "書籍詳細の例",
    content: (
      <div className={styles.detail}>
        <NightBook />
        <div>
          <strong>銀河鉄道の夜</strong>
          <small>宮沢 賢治</small>
          {add}
        </div>
      </div>
    ),
  },
  status: {
    caption: "読みたい本の登録例",
    content: (
      <>
        <div className={styles.status}>
          {filterOptions
            .filter(({ value }) => value !== "ALL")
            .map(({ value, label }) =>
              value === "WANT_TO_READ" ? (
                <strong key={value}>
                  <RiCheckLine />
                  {label}
                </strong>
              ) : (
                <span key={value}>{label}</span>
              ),
            )}
        </div>
        {add}
      </>
    ),
  },
  manual: { caption: "手動登録の例", content: <Method manual /> },
  title: {
    caption: "書籍情報の入力例",
    content: (
      <>
        <div className={styles.line}>
          タイトル
          <strong>
            月の便り
            <span className={styles.caret} />
          </strong>
        </div>
        <div className={styles.line}>
          読書ステータス
          <strong>
            <RiCheckLine />
            積読
          </strong>
        </div>
      </>
    ),
  },
  manualShelf: {
    caption: "手動登録後の本棚",
    content: (
      <>
        <Shelf manual />
        <span className={styles.result}>
          <RiCheckboxCircleFill />
          『月の便り』を本棚に追加
        </span>
      </>
    ),
  },
  camera: { caption: "バーコード登録の例", content: <Method /> },
  scan: {
    caption: "読み取りの例",
    content: (
      <>
        <svg
          viewBox="0 0 220 72"
          width="220"
          className={styles.scanner}
          aria-hidden="true"
          fill="none"
        >
          <rect width="220" height="72" rx="3" fill="#203c39" />
          <rect x="29" y="10" width="162" height="52" fill="#fffbf0" />
          <path
            stroke="#f6cb6e"
            strokeWidth="2.5"
            d="M20 21V6h16m148 0h16v15M20 51v15h16m148 0h16V51"
          />
          <path
            stroke="#182a27"
            strokeWidth="24"
            strokeDasharray="1 3 4 2 3 1 4 3 1 2 1 3"
            d="M39 28h142"
          />
          <text
            x="110"
            y="55"
            fill="#20372f"
            textAnchor="middle"
            letterSpacing="3"
            fontSize="13"
          >
            978••••••••••
          </text>
          <path
            className={styles.beam}
            stroke="#d76338"
            strokeWidth="2"
            d="M24 17h172"
          />
        </svg>
        <Target>
          3冊の登録へ進む
          <RiArrowRightLine />
        </Target>
      </>
    ),
  },
  bulk: {
    caption: "3冊まとめて登録する例",
    content: (
      <>
        <div className={styles.line}>
          読み取り結果<strong>3冊</strong>
        </div>
        <div className={styles.line}>
          読書状況
          <strong>
            積読
            <RiArrowDownSLine />
          </strong>
        </div>
        <Target>3冊を本棚に登録</Target>
      </>
    ),
  },
  shelf: {
    caption: "本棚で本を選ぶ例",
    content: (
      <>
        <div className={styles.tabs}>
          <span>すべて</span>
          <strong>読んでいる</strong>
          <span>積読</span>
        </div>
        <Shelf pick />
      </>
    ),
  },
  edit: {
    caption: "初めて記録を書く例",
    content: (
      <div className={styles.detail}>
        <NightBook />
        <div>
          <strong>自分の記録</strong>
          <small>読んでいる</small>
          <Target>
            <RiEditLine />
            記録を書く
          </Target>
        </div>
      </div>
    ),
  },
  save: {
    caption: "読書記録の入力例",
    content: (
      <>
        <span className={styles.stars} role="img" aria-label="5点満点中4点">
          <RiStarFill />
          <RiStarFill />
          <RiStarFill />
          <RiStarFill />
          <RiStarLine />
        </span>
        <span className={styles.note}>夜空を見上げたくなった。</span>
        <Target>
          <RiCheckLine />
          変更を保存
        </Target>
      </>
    ),
  },
  newList: {
    caption: "リスト名の入力例",
    content: (
      <>
        <span className={styles.name}>
          <RiAddLine />
          新しいリストを作る
        </span>
        <span className={styles.note}>旅に持っていく本</span>
        <Target>作成する</Target>
      </>
    ),
  },
  favorites: {
    caption: "リストを選ぶ例",
    content: (
      <>
        <div className={styles.tabs}>
          <span>
            <RiHeartLine />
            お気に入り
          </span>
          <strong>
            <RiListCheck2 />
            リスト
          </strong>
        </div>
        <Target>
          <RiCheckboxFill />
          旅に持っていく本
        </Target>
      </>
    ),
  },
  remove: {
    caption: "本をリストから外す例",
    content: (
      <>
        <div className={styles.line}>
          <span>
            <NightBook />
            銀河鉄道の夜
          </span>
          <RiMore2Fill />
        </div>
        <Target>リストから外す</Target>
      </>
    ),
  },
  pick: {
    caption: "10選に加える例",
    content: (
      <>
        <span className={styles.name}>名刺代わりの本10選</span>
        <TenShelf count={4} />
        <Target>
          <RiAddLine />
          10選に追加
        </Target>
      </>
    ),
  },
  collection: {
    caption: "5冊を選んだ例",
    content: (
      <>
        <div className={styles.line}>
          選んだ本<strong>5 / 10 冊</strong>
        </div>
        <TenShelf count={5} />
        <span className={styles.result}>あと5冊選ぶ</span>
      </>
    ),
  },
  share: {
    caption: "保存する画像の例",
    content: (
      <>
        <Image
          src="/guides/book_ten/step-3.png"
          width={1200}
          height={630}
          alt="選んだ10冊の表紙を5冊ずつ上下に並べた画像"
          sizes="210px"
        />
        <Target>
          <RiDownloadLine />
          画像を保存・共有
        </Target>
      </>
    ),
  },
};

export default function GuideExample({ example }: { example: Example }) {
  const { caption, content } = examples[example];
  return (
    <figure className={styles.diagram}>
      <figcaption>
        <span>{caption}</span>
        <ExampleScene example={example} />
      </figcaption>
      <div className={styles.sample}>{content}</div>
    </figure>
  );
}
