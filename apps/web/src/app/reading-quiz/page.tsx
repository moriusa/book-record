import type { Metadata } from "next";
import { readingQuestions } from "@/lib/readingQuiz";
import ReadingQuiz from "./ReadingQuiz";

const title = "読書タイプ診断";
const description = `本の選び方や読むペース、読後の過ごし方についての${readingQuestions.length}問で、あなたの読書タイプが分かります。結果を友だちと共有できます。`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/reading-quiz" },
  openGraph: {
    title,
    description,
    url: "/reading-quiz",
    images: ["/opengraph-image"],
  },
  twitter: { title, description, images: ["/opengraph-image"] },
};

export default function ReadingQuizPage() {
  return <ReadingQuiz />;
}
