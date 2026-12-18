import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogTsumihonCard from "@/components/blog/BlogTsumihonCard";
import { readingTypes } from "@/lib/readingQuiz";
import ShareResult from "./ShareResult";

type Props = { params: Promise<{ type: string }> };

export function generateStaticParams() {
  return readingTypes.map(({ slug }) => ({ type: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params;
  const result = readingTypes.find(({ slug }) => slug === type);
  if (!result) return {};

  const title = `${result.name}｜読書タイプ診断`;
  const description = result.description;
  const url = `/reading-quiz/result/${result.slug}`;
  const image = { url: `${url}/opengraph-image`, alt: result.name };

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: false, follow: true },
    openGraph: {
      title,
      description,
      url,
      images: [{ ...image, width: 1200, height: 630, type: "image/png" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function ReadingQuizResultPage({ params }: Props) {
  const { type } = await params;
  const result = readingTypes.find(({ slug }) => slug === type);
  if (!result) notFound();

  return (
    <div className="mx-auto max-w-190 px-3 pt-8 pb-16 text-[#293630] sm:px-6 sm:pt-14 sm:pb-24">
      <article className="overflow-hidden rounded-xl border border-[#dedacf] bg-[#fcfaf5]">
        <header className="grid gap-3 border-b border-[#dedacf] bg-[#f0ece0] px-5 py-7 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-6 sm:gap-y-4 sm:px-9 sm:py-9">
          <div className="sm:col-start-2 sm:row-start-1 sm:self-end">
            <p className="text-xs font-medium text-[#526158]">
              読書タイプ診断の結果
            </p>
            <h1 className="mt-2 font-serif-jp text-[clamp(1.75rem,6vw,2.4rem)] leading-snug font-bold tracking-[-0.035em]">
              {result.name}
            </h1>
          </div>
          <Image
            src={result.illustration}
            alt=""
            width={144}
            height={144}
            className="mx-auto size-28 object-contain sm:col-start-1 sm:row-span-2 sm:row-start-1 sm:size-36 sm:self-center"
          />
          <p className="text-sm leading-7 text-[#526158] sm:col-start-2 sm:row-start-2">
            {result.description}
          </p>
        </header>
        <div className="grid gap-3 px-5 py-6 sm:grid-cols-2 sm:gap-4 sm:px-9 sm:py-8">
          {[
            {
              id: "reading-habit-heading",
              title: "読書あるある",
              description: result.habit,
            },
            {
              id: "reading-tip-heading",
              title: "次に試したい読み方",
              description: result.tip,
            },
          ].map(({ id, title, description }) => (
            <section
              key={id}
              aria-labelledby={id}
              className="relative min-w-0 rounded-md border border-[#e2dbcd] bg-[#f7f3e9] px-4 py-5 before:absolute before:inset-s-4 before:top-0 before:h-0.5 before:w-7 before:bg-[#a89a73] sm:px-5 sm:before:inset-s-5"
            >
              <h2
                id={id}
                className="border-b border-[#e2dbcd] pb-2.5 font-serif-jp text-lg leading-snug font-semibold text-[#293630]"
              >
                {title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#43524a]">
                {description}
              </p>
            </section>
          ))}
        </div>
        <footer className="border-t border-[#dedacf] px-5 py-4 sm:px-9 sm:py-5">
          <ShareResult resultName={result.name}>
            <Link
              href="/reading-quiz"
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-sm text-sm font-medium text-[#43584e] underline decoration-[#84988a] underline-offset-4 hover:decoration-current"
            >
              診断トップへ
            </Link>
          </ShareResult>
        </footer>
      </article>
      <div className="mt-6 sm:mt-8">
        <BlogTsumihonCard placement="reading-quiz" />
      </div>
    </div>
  );
}
