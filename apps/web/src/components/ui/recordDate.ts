import type { BookStatus } from "@/types/book";

export const getToday = () => {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
};

// Keep the date in the form while switching statuses, not in an unfinished book.
export function prepareBookRecord<
  T extends { status: BookStatus; completedAt: string | null },
>(draft: T) {
  return {
    ...draft,
    completedAt:
      draft.status === "COMPLETED" ? draft.completedAt || null : null,
  };
}
