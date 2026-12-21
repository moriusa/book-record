import type { FilterStatus } from "@/types/book";
import { StatusStamp } from "./StatusStamp";
import "./status-seal.css";

export function StatusSeal({
  status,
  className,
}: {
  status: FilterStatus;
  className: string;
}) {
  return (
    <span className={`status-seal ${className}`} aria-hidden="true">
      <StatusStamp status={status} />
      <svg className="marker-stars" viewBox="0 0 24 32">
        <path d="M7 0q1 8 7 9-6 1-7 9Q6 10 0 9q6-1 7-9M18 17q0 5 5 6-5 1-5 6-1-5-5-6 4-1 5-6Z" />
      </svg>
    </span>
  );
}
