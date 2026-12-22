const words = new Intl.Segmenter("ja", { granularity: "word" });
const characters = new Intl.Segmenter("ja");

// Estimate advances in em, then fit the longest line to the available space.
function advance(char: string) {
  if (/\s/.test(char)) return 0.4;
  if (/^[a-z0-9.,:;!'-]$/i.test(char) && !/[mMwW]/.test(char)) return 0.7;
  return 1;
}

export function headline(title: string) {
  const text = title.replace(/\s+/g, " ").trim();
  const glyphs = Array.from(characters.segment(text)).slice(0, 86);
  const breaks = new Set(Array.from(words.segment(text), (w) => w.index));
  const total = [0];
  for (const { segment } of glyphs)
    total.push(total[total.length - 1] + advance(segment));
  const width = total[glyphs.length];
  const rows = Math.min(
    4,
    Math.max(1, Math.ceil(width / (width > 32 ? 18.5 : 16))),
  );
  const target = width / rows;
  // Minimise raggedness over the entire headline, preferring phrase boundaries
  // and keeping punctuation, numbers and small kana with the preceding word.
  // Prefer keeping quoted titles intact when they fit on a single line.
  const quoted = Array.from(text.matchAll(/『[^』]+』|「[^」]+」/g));
  const cuts = [0];
  let best = Infinity;
  let layout: number[] = [];
  function split(start: number, score: number) {
    const last = cuts.length === rows;
    for (let i = last ? glyphs.length : start + 1; i <= glyphs.length; i++) {
      const length = total[i] - total[start];
      if (!last && length > target + 5) break;
      if (!last && (length < target - 5 || i === glyphs.length)) continue;
      const prev = glyphs[i - 1].segment,
        next = glyphs[i]?.segment;
      let cost = score + (length - target) ** 2;
      if (!last) {
        if (
          /[「『（【〈《(]/.test(prev) ||
          /[、。・！？）」』】〉》っゃゅょッャュョー:：)]/.test(next)
        )
          cost += 200;
        const index = glyphs[i].index;
        if (!breaks.has(index)) cost += 24;
        if (
          quoted.some(
            (match) =>
              match.index < index && index < match.index + match[0].length,
          )
        )
          cost += 38;
        if (/[一-龠]/.test(prev) && /[ぁ-ん]/.test(next)) cost += 8;
        if (/[A-Za-z0-9]/.test(prev) && /[A-Za-z0-9]/.test(next)) cost += 50;
        if (/[。！？：】]/.test(prev) || next === "｜") cost -= 34;
        if (/[、・]/.test(prev) || next === "【") cost -= 6;
        if (/[ァ-ンー]/.test(prev) && /[ァ-ンー]/.test(next)) cost += 22;
        if (prev === "｜") cost += 12;
        if (/[をにがとはでへもやの]/.test(next)) cost += 14;
      }
      if (last) {
        if (cost < best) {
          best = cost;
          layout = [...cuts, i];
        }
      } else {
        cuts.push(i);
        split(i, cost);
        cuts.pop();
      }
    }
  }
  split(0, 0);
  const lines = layout.slice(1).map((end, i) =>
    glyphs
      .slice(layout[i], end)
      .map((c) => c.segment)
      .join("")
      .trim()
      .replace(/^｜|｜$/g, ""),
  );
  if (
    glyphs.length &&
    glyphs[glyphs.length - 1].index + glyphs[glyphs.length - 1].segment.length <
      text.length
  )
    lines[lines.length - 1] += "…";
  const longest = Math.max(
    ...lines.map((line) =>
      Array.from(line).reduce((sum, c) => sum + advance(c), 0),
    ),
  );
  return {
    lines,
    fontSize: Math.min(
      77,
      Math.floor(990 / longest),
      Math.floor(290 / (rows * 1.33)),
    ),
  };
}
