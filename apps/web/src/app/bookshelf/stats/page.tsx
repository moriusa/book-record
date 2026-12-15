import type { Metadata } from "next";
import Link from "next/link";
import { RiArrowLeftLine } from "react-icons/ri";
import ReadingStatistics from "./ReadingStatistics";

export const metadata: Metadata = {
  title: "読書の振り返り",
};

export default function ReadingStatisticsPage() {
  return (
    <main className="mx-auto max-w-270 px-5 pt-6 pb-24 text-[#293630] sm:px-8 sm:pt-10">
      <Link
        href="/bookshelf"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-[#43584e] underline decoration-[#43584e]/45 underline-offset-4 hover:decoration-current"
      >
        <RiArrowLeftLine aria-hidden="true" />
        本棚へ戻る
      </Link>
      <header className="mt-3 border-b border-[#344941]/15 pb-5 sm:mt-5 sm:pb-6">
        <h1 className="font-serif-jp text-3xl font-semibold tracking-[-0.04em] sm:text-[42px]">
          読書の振り返り
        </h1>
      </header>
      <ReadingStatistics />
    </main>
  );
}
