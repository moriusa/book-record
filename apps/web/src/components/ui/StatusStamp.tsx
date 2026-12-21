import type { BookStatus, FilterStatus } from "@/types/book";

// The order matches the five illustrations in shelf-stamps.webp.
export const bookStatusOptions = [
  { value: "WANT_TO_READ", label: "読みたい", color: "var(--ink-want)" },
  {
    value: "READING",
    label: "読んでいる",
    compact: "読書中",
    color: "var(--ink-reading)",
  },
  {
    value: "COMPLETED",
    label: "読み終わった",
    compact: "読了",
    color: "var(--ink-completed)",
  },
  { value: "ON_HOLD", label: "積読", color: "var(--ink-hold)" },
] satisfies {
  value: BookStatus;
  label: string;
  compact?: string;
  color: string;
}[];

export const filterOptions: {
  value: FilterStatus;
  label: string;
  compact?: string;
}[] = [{ value: "ALL", label: "すべて" }, ...bookStatusOptions];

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

export function StatusHint() {
  return (
    <p className="status-hint">
      <span>
        気になる本は<strong data-status="WANT_TO_READ">「読みたい」</strong>
      </span>
      <span>
        手元の未読本は<strong data-status="ON_HOLD">「積読」</strong>
      </span>
    </p>
  );
}
