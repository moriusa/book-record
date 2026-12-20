import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { RiRestartLine } from "react-icons/ri";
import MastIcon from "@/components/layout/MastIcon";
import { bindings, ReadingPlate } from "../../ReadingPlate";
import "../../quiz.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import ShelfInvitation from "./ShelfInvitation";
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
    <div
      className="quiz-page quiz-result"
      style={{ "--binding": bindings[result.slug] } as CSSProperties}
    >
      <article className="quiz-sheet">
        <header className="quiz-night">
          <ReadingPlate slug={result.slug} />
          <p>つみほん　｜　読書タイプ診断</p>
          <h1>{result.name}</h1>
          <p className="quiz-description">{result.description}</p>
        </header>
        <div className="quiz-body">
          <ShareResult resultName={result.name}>
            <Link href="/reading-quiz" className="quiz-again">
              <RiRestartLine aria-hidden="true" />
              診断トップへ
            </Link>
          </ShareResult>
          <div className="quiz-notes">
            <section aria-labelledby="reading-habit-heading">
              <h2 id="reading-habit-heading">
                <MastIcon item="/guides" />
                読書あるある
              </h2>
              <p>{result.habit}</p>
            </section>
            <section aria-labelledby="reading-tip-heading">
              <h2 id="reading-tip-heading">
                <MastIcon item="/reading-quiz" />
                次に試したい読み方
              </h2>
              <p>{result.tip}</p>
            </section>
          </div>
        </div>
      </article>
      <ShelfInvitation slug={result.slug} />
    </div>
  );
}
