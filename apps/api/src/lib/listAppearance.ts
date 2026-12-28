const choices = {
  binding: ["cloth", "leather", "stars"],
  color: ["auto", "jade", "navy", "berry", "amber", "olive", "violet"],
  motif: ["auto", "moon", "ship", "flower", "lantern", "forest", "star"],
} as const;
export type ListAppearance = {
  [K in keyof typeof choices]: (typeof choices)[K][number];
};
export function isAppearance(value: unknown): value is ListAppearance {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.keys(value).length !== 3
  )
    return false;
  const obj = value as Record<string, unknown>;
  return Object.entries(choices).every(([key, values]) =>
    values.some((v) => v === obj[key]),
  );
}
export function customDesign(value: ListAppearance) {
  return (
    value.binding !== "cloth" ||
    value.color !== "auto" ||
    value.motif !== "auto"
  );
}
