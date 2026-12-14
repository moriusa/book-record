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
  default: {
    title: "次に読みたい本を、自分の本棚へ。",
    description: "読みたい本や読み終えた本を、自分の本棚にまとめられます。",
    href: "/books/search",
    action: "本を探す",
  },
};

type Props = { categorySlugs: readonly string[] };

export default function BlogTsumihonCard({ categorySlugs }: Props) {
  const variant = categorySlugs.includes("reading-log")
    ? "reading-log"
    : categorySlugs.includes("bookshelf")
      ? "bookshelf"
      : "default";
  const copy = cardCopy[variant];

  return (
    <section
      aria-labelledby="blog-tsumihon-title"
      className="rounded-2xl border border-[#c9d4c7] bg-[#eff2e9] p-5 shadow-[0_3px_12px_rgb(38_58_49/5%)] @container sm:p-6"
    >
      <div className="@lg:grid @lg:grid-cols-[minmax(0,1fr)_6rem] @lg:items-center @lg:gap-6">
        <div>
          <p className="flex items-center gap-2 text-xs font-medium text-[#40584e]">
            <RiBookOpenLine className="shrink-0 text-base" aria-hidden="true" />
            読書記録アプリ・つみほん
          </p>
          <h2
            id="blog-tsumihon-title"
            className="mt-2 font-serif-jp text-xl leading-snug font-semibold text-[#263b31] sm:text-2xl"
          >
            {copy.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4b5e54]">
            {copy.description}
          </p>
        </div>
        <div className="hidden justify-center rounded-xl bg-[#dce5d8] px-2 py-3 @lg:flex">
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
      <div className="mt-4 flex flex-col gap-1 @lg:flex-row @lg:items-start @lg:gap-4">
        <Link
          href={copy.href}
          className="group flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#344f41] px-4 py-2 text-center text-sm font-medium text-white transition-colors hover:bg-[#263b31] @lg:w-auto"
        >
          {copy.action}
          <RiArrowRightLine
            aria-hidden="true"
            className="shrink-0 text-base motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
          />
        </Link>
        <Link
          href="/guides"
          className="inline-flex min-h-11 items-center self-center text-sm font-medium text-[#40584e] underline decoration-[#839688] underline-offset-4 hover:text-[#263b31] @lg:self-auto"
        >
          つみほんの使い方
        </Link>
      </div>
    </section>
  );
}
