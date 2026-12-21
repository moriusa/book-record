import type { Metadata } from "next";
import Home from "@/components/home/Home";
import updates from "@/data/updates.json";
import { readingQuestions, readingTypes } from "@/lib/readingQuiz";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Page() {
  return (
    <Home
      updates={updates.slice(0, 3).map(({ date, title, version }) => ({
        date,
        title,
        version,
      }))}
      questionCount={readingQuestions.length}
      typeCount={readingTypes.length}
    />
  );
}
