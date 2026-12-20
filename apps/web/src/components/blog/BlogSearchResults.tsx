import Link from "next/link";
import {
  RiBookOpenLine, RiBookShelfLine, RiCloseLine, RiGovernmentLine,
  RiQuillPenLine, RiSearchLine, RiStore2Line,
} from "react-icons/ri";
import { getBlogPageHref } from "@/lib/blogPagination";
import { FrontBib, FrontMarkings } from "../ui/BookshopCat";
import GenreIndex from "./GenreIndex";

function CatalogueCat({ curious }: { curious: boolean }) {
  return (
    <svg className="catalogue-cat" viewBox="0 0 206 130" aria-hidden="true" fill="#f4cf86">
      <path d="M39 18a17 17 0 1 0 15 23Q32 41 39 18ZM167 13l3 9 7 3-7 3-3 9-3-9-7-3 7-3ZM23 60l2 6 5 2-5 2-2 6-2-6-5-2 5-2Z" />
      <circle cx="62" cy="10" r="1.7" />
      <circle cx="185" cy="47" r="2" />
      <path fill="#bc694b" d="M11 87V76h47v11Z" />
      <path fill="#f5e6bf" d="M15 84v-5h43v5Z" />
      <path fill="#69968a" d="M148 87V60h14v27Zm16 0V48h12v39Z" />
      <path d="M152 64h6v2h-6Zm15-11h6v2h-6Zm10 6 10-3 9 29-10 3Z" />
      <g transform="translate(102 4)">
        <path fill="#102829" stroke="#e6cf9f" strokeWidth="1.6"
          d="M-40 92Q-39 53 0 53T40 92Z" />
        <FrontBib />
        <path fill="#c65739" d={curious
          ? "M-20 53Q0 63 23 57Q31 61 34.4 69Q3 78-28.6 62Q-25 57-20 53Z"
          : "M-23 57q23 10 46 0l2 7q-25 11-50 0Z"} />
        <circle cy={curious ? 74 : 72} r="4" stroke="#ad7737" />
        <g transform={curious ? "rotate(13 0 59)" : undefined}>
          <path fill="#102829" stroke="#e6cf9f" strokeWidth="1.6"
            d="M-30 38l2-34 17 16q11-3 22 0L28 4l2 34C37 73-37 73-30 38Z" />
          <FrontMarkings hideLeftPaw hideRightPaw />
        </g>
      </g>
      <path fill="#895036" d="M6 87h194v43H6Z" />
      <path fill="none" stroke="currentColor" d="M10 130V92h186v38" />
      {[37, 103, 169].map((x) => (
        <g key={x} transform={`translate(${x} 108)`}>
          <path d="M-19-8h38V7h-38Z" />
          <path fill="#fff2cd" stroke="#895036" d="M-16-5h32v9h-32Z" />
          <path d="M-8 10H8v3H-8Z" />
        </g>
      ))}
      <path fill="none" stroke="#e6cf9f" d="M69 92v38m68-38v38" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${102 + side * 22} 88)`} stroke="#b99963">
          <path fill="#f5e6bf" d="M-10 1c0-14 20-14 20 0q0 5-10 5t-10-5Z" />
          <path d="M-3 6V2m6 4V2" />
        </g>
      ))}
    </svg>
  );
}

export function BlogSearchHeading({ keyword, page, count }: {
  keyword: string;
  page: number;
  count: number | null;
}) {
  return (
    <div className="catalogue-heading">
      <div>
        <h2 id="latest-heading">
          <span>「<bdi>{keyword}</bdi>」</span>の検索結果
        </h2>
        <div className="catalogue-actions">
          {count !== null && (
            <p role="status">
              <strong>{count.toLocaleString("ja-JP")}</strong>件
              {page > 1 && <span>／ {page}ページ目</span>}
            </p>
          )}
          <Link className="journal-clear" href="/blog">
            <RiCloseLine aria-hidden="true" />検索を解除
          </Link>
        </div>
      </div>
      <CatalogueCat curious={count === 0} />
    </div>
  );
}

const suggestions = [
  { term: "積読", Icon: RiBookShelfLine },
  { term: "読書記録", Icon: RiQuillPenLine },
  { term: "本屋", Icon: RiStore2Line },
  { term: "小説", Icon: RiBookOpenLine },
  { term: "図書館", Icon: RiGovernmentLine },
];

function OpenBook() {
  return (
    <svg className="catalogue-book" viewBox="0 0 180 44" aria-hidden="true" fill="#ac7736">
      <path stroke="currentColor" d="M8 30h50m64 0h50" />
      <path d="M1 30l4-3 4 3-4 3Zm170 0 4-3 4 3-4 3ZM90 1q1 7 7 9-6 1-7 9-1-8-7-9 6-2 7-9ZM76 7l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM104 6l1 2 2 1-2 1-1 2-1-2-2-1 2-1Z" />
      <path fill="var(--pine)" d="M65 20q16-1 25 6 9-7 25-6l3 17q-18-1-28 5-10-6-28-5Z" />
      <path fill="#ffedbf" stroke="#9b6b39" strokeLinejoin="round"
        d="M90 38q-8-6-24-5l3-17q14 0 21 7 7-7 21-7l3 17q-16-1-24 5Zm0 0V23" />
      <path fill="#b45434" d="M100 18l4-1 2 14-3-2-2 3Z" />
    </svg>
  );
}

export function EmptySearch({ failed, keyword }: { failed: boolean; keyword: string }) {
  if (failed) {
    return (
      <div className="catalogue-empty" role="alert">
        <h3>記事を検索できませんでした</h3>
        <p>時間をおいて、<wbr />もう一度検索してください。</p>
      </div>
    );
  }

  const examples = suggestions.filter(({ term }) => term !== keyword).slice(0, 4);
  return (
    <>
      <div className="catalogue-empty catalogue-slip">
        <OpenBook />
        <h3>記事が見つかりませんでした</h3>
        <p>短い言葉やひらがなで、<wbr />もう一度お試しください。</p>
        <nav aria-labelledby="suggestions-heading">
          <h4 id="suggestions-heading">別のキーワードで探す</h4>
          {examples.map(({ term, Icon }) => (
            <Link key={term} href={getBlogPageHref("/blog", 1, term)}>
              <span><Icon aria-hidden="true" /></span>
              {term}
              <RiSearchLine aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>
      <section aria-labelledby="categories-heading">
        <h2 className="journal-heading" id="categories-heading">ジャンルから探す</h2>
        <GenreIndex />
      </section>
    </>
  );
}
