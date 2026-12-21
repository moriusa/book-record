import { publicPageMetadata } from "@/lib/publicPageMetadata";
import { readingQuestions } from "@/lib/readingQuiz";
import ReadingQuiz from "./ReadingQuiz";

const title = "読書タイプ診断";
const description = `本の選び方や読むペース、読後の過ごし方についての${readingQuestions.length}問で、あなたの読書タイプが分かります。結果を友だちと共有できます。`;

export const metadata = publicPageMetadata({
  title,
  description,
  path: "/reading-quiz",
});

export default function ReadingQuizPage() {
  return <ReadingQuiz />;
}
