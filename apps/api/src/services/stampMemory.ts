import type { SealMemoryV2 } from "../db/schema.js";
import { pairs, type Seal } from "./albumRules.js";

type DisplayMemory = { ids: string[]; fact?: string; listId?: string };
const strings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((part) => typeof part === "string");
const uuid = (id: string) => /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id);
const date = (s: unknown): s is string =>
  typeof s === "string" &&
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;
const month = (s: unknown): s is string =>
  typeof s === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);

// JSONB can contain unknown snapshots. Decode only the facts for this exact seal.
export function apiMemory(kind: Seal | undefined, value: unknown): DisplayMemory | undefined {
  if (!kind || !value || typeof value !== "object") return;
  const m = value as Partial<SealMemoryV2>;
  if (
    m.version !== 2 ||
    !strings(m.userBookIds) ||
    m.userBookIds.length > 64 ||
    !m.userBookIds.every(uuid)
  )
    return;
  const ids = m.userBookIds;
  switch (kind) {
    case "waiting":
    case "reunion":
      if (Number.isSafeInteger(m.intervalDays) && m.intervalDays! >= 0)
        return { ids, fact: String(m.intervalDays) };
      break;
    case "window":
      if (typeof m.keyword === "string" && /^[月星雨雪花森海猫]$/u.test(m.keyword))
        return { ids, fact: m.keyword };
      break;
    case "pair":
      if (
        strings(m.keywordPair) &&
        m.keywordPair.length === 2 &&
        pairs.some(([a, b]) => a === m.keywordPair?.[0] && b === m.keywordPair[1])
      )
        return { ids, fact: m.keywordPair.join("と") };
      break;
    case "spines":
      if (typeof m.initial === "string" && /^\p{Ideographic}$/u.test(m.initial))
        return { ids, fact: m.initial };
      break;
    case "neighbors":
      if (date(m.registeredOn)) return { ids, fact: m.registeredOn };
      break;
    case "calendar":
      if (date(m.completedOn)) return { ids, fact: m.completedOn };
      break;
    case "echo":
      if (
        strings(m.completionDates) &&
        m.completionDates.length === 2 &&
        m.completionDates.every(date)
      )
        return { ids, fact: m.completionDates.join("/") };
      break;
    case "nextMonth":
      if (month(m.registeredMonth) && month(m.completedMonth))
        return { ids, fact: m.registeredMonth + "/" + m.completedMonth };
      break;
    case "triangle":
      if (month(m.completedMonth)) return { ids, fact: m.completedMonth };
      break;
    case "newYear":
      if (Number.isInteger(m.newYear) && m.newYear! >= 1 && m.newYear! <= 9999)
        return { ids, fact: String(m.newYear) };
      break;
    case "crossing":
      if (
        strings(m.listIds) &&
        m.listIds.length === 2 &&
        m.listIds[0] !== m.listIds[1] &&
        m.listIds.every(uuid)
      )
        return { ids, fact: m.listIds.join("/") };
      break;
    case "journey":
      if (date(m.completedOn) && strings(m.listIds) && m.listIds.length === 1 && uuid(m.listIds[0]))
        return { ids, fact: m.completedOn, listId: m.listIds[0] };
      break;
    case "letters":
    case "overtake":
    case "detour":
    case "seasons":
    case "card":
      return { ids };
  }
}
