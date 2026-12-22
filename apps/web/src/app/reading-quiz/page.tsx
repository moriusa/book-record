import { publicPageMetadata } from "@/lib/publicPageMetadata";
import { readingQuestions } from "@/lib/readingQuiz";
import ReadingQuiz from "./ReadingQuiz";

const title = "読書タイプ診断";
const description = `本の選び方や読むペース、読後の過ごし方についての${readingQuestions.length}問で、あなたの読書タイプが分かります。結果を友だちと共有できます。`;

export const metadata = publicPageMetadata({
  title,
  description,
  path: "/reading-quiz",
  image: {
    url: "/share/reading-quiz",
    alt: "つみほんの読書タイプ診断｜星を見上げる看板猫と、読書の楽しみを描いた蔵書票",
  },
});

export default function ReadingQuizPage() {
  return <ReadingQuiz />;
}
