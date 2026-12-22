import type { BookDetails } from "@/lib/getStoredBookByIsbn";

const sentences = new Intl.Segmenter("ja", { granularity: "sentence" });
const characters = new Intl.Segmenter("ja");

export function bookDescription({
  itemCaption,
  title,
  author,
  publisherName,
}: Pick<BookDetails, "itemCaption" | "title" | "author" | "publisherName">) {
  const imprint = [author?.trim(), publisherName?.trim()]
    .filter(Boolean)
    .join("／");
  const text = (
    itemCaption?.trim() ||
    [`『${title}』の書籍情報`, imprint, "つみほんで読書記録を残せます。"]
      .filter(Boolean)
      .join("｜")
  ).replace(/\s+/g, " ");

  if (text.length <= 120) return text;

  // Keep complete sentences when there is enough context for a preview.
  let complete = "";
  for (const { index, segment } of sentences.segment(text)) {
    if (index + segment.length > 120) break;
    complete += segment;
  }
  if (complete.length >= 60) return complete.trimEnd();

  let excerpt = "";
  for (const { segment } of characters.segment(text)) {
    if (excerpt.length + segment.length > 119) break;
    excerpt += segment;
  }
  return excerpt.replace(/[\s、，,「『（…]+$/u, "") + "…";
}
