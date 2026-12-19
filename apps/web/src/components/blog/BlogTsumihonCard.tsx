import Image from "next/image";
import Link from "next/link";
import { RiArrowRightLine, RiBookOpenLine } from "react-icons/ri";

const cardCopy = {
  bookshelf: {
    title: "手元の積読から、まず1冊。",
    description: "手元の本を探して、自分の本棚で積読を整理できます。",
    href: "/books/search",
    action: "手元の本を検索する",
  },
  "reading-log": {
    title: "読んだ日の気持ちを、残しておく。",
    description:
      "読み終えた本に感想や評価を添えて、自分だけの本棚で振り返れます。",
    href: "/guides/edit-reading-record",
    action: "読書記録のつけ方を見る",
  },
  "reading-quiz": {
    title: "自分の読書を、本棚に残そう。",
    description: "気になる本を集めて、読み終えた本には感想や評価を残せます。",
    href: "/books/search",
    action: "本を探す",
  },
  default: {
    title: "次に読みたい本を、自分の本棚へ。",
    description: "読みたい本や読み終えた本を、自分の本棚にまとめられます。",
    href: "/books/search",
    action: "本を探す",
  },
};

type Props = {
  categorySlugs?: readonly string[];
  placement?: "blog" | "reading-quiz";
};

export default function BlogTsumihonCard({
  categorySlugs = [],
  placement = "blog",
}: Props) {
  const isBlog = placement === "blog";
  let copy = cardCopy.default;
  if (placement === "reading-quiz") {
    copy = cardCopy["reading-quiz"];
  } else if (categorySlugs.includes("reading-log")) {
    copy = cardCopy["reading-log"];
  } else if (categorySlugs.includes("bookshelf")) {
    copy = cardCopy.bookshelf;
  }
  const headingId = `${placement}-tsumihon-title`;
  const secondaryLinkClass = `inline-flex min-h-11 items-center text-sm font-medium text-[#40584e] underline decoration-[#839688] underline-offset-4 hover:text-[#263b31] ${
    isBlog ? "max-w-full leading-6" : ""
  }`;

  return (
    <section
      aria-labelledby={headingId}
      className={`@container ${
        isBlog
          ? "border-t-2 border-[#b56d48] bg-[#e9e3d7] px-4 py-6 sm:px-8 sm:py-8"
          : "rounded-xl border border-[#cfd8ce] border-s-[3px] border-s-[#75887c] bg-[#f1f4ee] px-5 py-6 sm:px-7 sm:py-7"
      }`}
    >
      <div className="@lg:grid @lg:grid-cols-[minmax(0,1fr)_6rem] @lg:items-center @lg:gap-6">
        <div>
          <p className="flex items-center gap-2 text-xs leading-5 font-medium text-[#526158]">
            {!isBlog && (
              <RiBookOpenLine
                className="shrink-0 text-base"
                aria-hidden="true"
              />
            )}
            読書記録アプリ・つみほん
          </p>
          <h2
            id={headingId}
            className={`mt-3 font-serif-jp text-xl font-semibold text-balance sm:text-2xl ${
              isBlog
                ? "leading-[1.55] text-[#20372f]"
                : "leading-relaxed text-[#293630] sm:leading-snug"
            }`}
          >
            {copy.title}
          </h2>
          <p
            className={`mt-3 text-sm leading-7 text-[#43524a] sm:max-w-100 ${isBlog ? "sm:text-base sm:leading-8" : ""}`}
          >
            {copy.description}
          </p>
        </div>
        <div
          className={`hidden justify-center @lg:flex ${
            isBlog
              ? "border-s border-[#849487]/40 ps-4"
              : "rounded-lg border border-[#cfd8ce] bg-[#e8ede5] px-2 py-3"
          }`}
        >
          <Image
            src="/bookshelf_sp.png"
            alt=""
            width={361}
            height={674}
            sizes="72px"
            className="h-auto w-18 rounded-md border border-[#344941]/20 shadow-sm"
          />
        </div>
      </div>
      <div
        className={`flex flex-wrap items-center justify-end border-t pt-4 ${
          isBlog
            ? "mt-5 gap-x-2 gap-y-1 border-[#849487]/45 sm:mt-6 sm:gap-x-4"
            : "mt-5 gap-x-3 gap-y-2 border-[#cfd8ce] @lg:gap-x-4"
        }`}
      >
        <Link
          href={copy.href}
          className={`group flex min-h-11 max-w-full items-center justify-center gap-2 py-2 text-center text-sm font-medium transition-colors ${
            isBlog
              ? "rounded-xs bg-[#20372f] px-3 text-[#f8f5ee] hover:bg-[#344f41] sm:px-4"
              : "rounded-lg bg-[#344f41] px-4 text-white hover:bg-[#263b31]"
          }`}
        >
          {copy.action}
          <RiArrowRightLine
            aria-hidden="true"
            className="shrink-0 text-base motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
          />
        </Link>
        <Link href="/guides" className={secondaryLinkClass}>
          つみほんの使い方
        </Link>
        {isBlog && (
          <Link href="/reading-quiz" className={secondaryLinkClass}>
            読書タイプ診断
          </Link>
        )}
      </div>
    </section>
  );
}
