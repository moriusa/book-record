export const normalRules = {
  "finished.1": [1, 3, 5],
  "finished.10": [10, 20, 30],
  "finished.40": [40, 60, 80],
  "finished.100": [100, 150, 200],
  "note.1": [1, 10, 50],
  "rating.1": [1, 12, 50],
  "record.complete": [3, 15, 40],
  "discovery.authors": [3, 15, 50],
  "discovery.week": [3, 5, 7],
  "discovery.title": [1, 3, 7],
  "discovery.colors": [2, 4, 6],
  "discovery.selection": [3, 6, 10],
  "season.spring": [1, 5, 15],
  "season.summer": [1, 5, 15],
  "season.autumn": [1, 5, 15],
  "season.winter": [1, 5, 15],
  "season.all": [1, 3, 8],
  "month.all": [4, 8, 12],
} satisfies Record<string, [number, number, number]>;

export const pairs = [
  ["朝", "夜"],
  ["空", "海"],
  ["山", "川"],
  ["春", "秋"],
  ["夏", "冬"],
  ["光", "影"],
  ["太陽", "月"],
  ["犬", "猫"],
] as const;

export const sealRules = {
  waiting: [1, 5, 12],
  window: [2, 4, 6],
  neighbors: [1, 3, 6],
  nextMonth: [1, 4, 10],
  pair: [1, 3, 5],
  triangle: [1, 4, 12],
  reunion: [1, 3, 8],
  letters: [1, 3, 6],
  overtake: [1, 3, 6],
  detour: [1, 4, 10],
  spines: [1, 3, 6],
  crossing: [1, 3, 6],
  echo: [1, 3, 7],
  calendar: [7, 21, 31],
  seasons: [1, 2, 3],
  card: [3, 5, 10],
  journey: [1, 3, 6],
  newYear: [1, 2, 3],
} satisfies Record<string, [number, number, number]>;

export type Normal = keyof typeof normalRules;
export type Seal = keyof typeof sealRules;
const suffix = (tier: number) => (tier ? ".star" + (tier + 1) : "");

export function normalCode(kind: Normal, tier: number) {
  const v2 =
    kind === "record.complete"
      ? tier !== 1
      : kind === "month.all" ||
        (tier > 0 &&
          (kind.startsWith("season.") ||
            ["finished.10", "finished.100", "note.1", "rating.1"].includes(kind)));
  return (v2 ? "v2." : "") + kind + suffix(tier);
}

export function sealCode(kind: Seal, tier: number) {
  const v2 = [
    "waiting",
    "window",
    "reunion",
    "letters",
    "echo",
    "calendar",
    "card",
    "journey",
  ].includes(kind);
  return (v2 ? "study.v2." : "study.v3.") + kind + suffix(tier);
}

export const sealKinds = new Map(
  (Object.keys(sealRules) as Seal[]).flatMap((kind) =>
    sealRules[kind].map((_, tier) => [sealCode(kind, tier), kind] as const),
  ),
);
export const albumCodes = [
  ...(Object.keys(normalRules) as Normal[]).flatMap((kind) =>
    normalRules[kind].map((_, tier) => normalCode(kind, tier)),
  ),
  "shelf.300",
  "shelf.500",
  ...sealKinds.keys(),
];
