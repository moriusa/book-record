import type { SealMemory, SealMemoryV2 } from "../db/schema.js";

export function writesV2() {
  return process.env.STAMP_RELEASE === "v2" || process.env.STAMP_RELEASE === "anniversaries";
}

const strings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((part) => typeof part === "string");

// A memory is a snapshot. Only translate its stored facts, never reconstruct
// them from a book or list that may have changed or disappeared.
export function apiMemory(m: SealMemory | SealMemoryV2 | null): SealMemory | undefined {
  if (!m || typeof m !== "object") return;
  if (!("version" in m)) {
    if (!strings(m.ids)) return;
    return {
      ids: m.ids,
      ...(typeof m.fact === "string" && { fact: m.fact }),
      ...(typeof m.listId === "string" && { listId: m.listId }),
    };
  }
  if (m.version !== 2 || !strings(m.userBookIds)) return;
  const out: SealMemory = { ids: m.userBookIds };
  if (strings(m.listIds) && m.listIds.length === 1) out.listId = m.listIds[0];
  if (strings(m.listIds) && m.listIds.length === 2) out.fact = m.listIds.join("/");
  else if (Number.isSafeInteger(m.intervalDays)) out.fact = String(m.intervalDays);
  else if (Number.isSafeInteger(m.newYear)) out.fact = String(m.newYear);
  else if (strings(m.keywordPair) && m.keywordPair.length === 2) out.fact = m.keywordPair.join("と");
  else if (strings(m.completionDates) && m.completionDates.length === 2) out.fact = m.completionDates.join("/");
  else if (typeof m.registeredMonth === "string" && typeof m.completedMonth === "string")
    out.fact = m.registeredMonth + "/" + m.completedMonth;
  else {
    const fact = m.keyword ?? m.initial ?? m.registeredOn ?? m.completedOn ?? m.completedMonth ?? m.decade;
    if (typeof fact === "string") out.fact = fact;
  }
  return out;
}

// Reject malformed JSON references before binding them to a PostgreSQL UUID.
export const validReference = (id: string) =>
  /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id);
