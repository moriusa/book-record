export type Daylight = "morning" | "day" | "evening" | "night";

export function daylight(hour: number): Daylight {
  if (hour < 6 || hour >= 22) return "night";
  if (hour < 11) return "morning";
  if (hour < 17) return "day";
  return "evening";
}
