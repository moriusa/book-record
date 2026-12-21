import type { Metadata } from "next";
import ReadingStatistics from "./ReadingStatistics";

export const metadata: Metadata = {
  title: "読書の振り返り",
};

export default function ReadingStatisticsPage() {
  return <ReadingStatistics />;
}
