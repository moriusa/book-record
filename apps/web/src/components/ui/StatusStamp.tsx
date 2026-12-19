import type { FilterStatus } from "@/types/book";

// The order matches the five illustrations in shelf-stamps.webp.
export const filterOptions = [
  { value: "ALL", label: "すべて" },
  { value: "WANT_TO_READ", label: "読みたい" },
  { value: "READING", label: "読んでいる", compact: "読書中" },
  { value: "COMPLETED", label: "読み終わった", compact: "読了" },
  { value: "ON_HOLD", label: "積読" },
] satisfies { value: FilterStatus; label: string; compact?: string }[];

export function StatusStamp({ status }: { status: FilterStatus }) {
  const index = filterOptions.findIndex(({ value }) => value === status);
  return (
    <span
      className="shelf-stamp"
      aria-hidden="true"
      style={{
        maskPosition: `${(index * 100) / (filterOptions.length - 1)}% center`,
      }}
    />
  );
}
