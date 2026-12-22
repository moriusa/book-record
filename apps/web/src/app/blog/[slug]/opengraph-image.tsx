import { articleCover } from "@/components/share/Cover";
import { genreColors, genreFor } from "@/components/blog/JournalArt";
import GenreArt from "@/components/blog/GenreArt";
import { blogCategories } from "@/data/blogCategories";
import { getBlogPost } from "@/lib/microcms";
import { cardSize } from "@/lib/publicPageMetadata";
import { headline } from "./headline";

export const size = cardSize;
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const post = await getBlogPost((await params).slug);
  const genre =
    genreFor(post?.category) ??
    blogCategories.find((item) => item.slug === "tsumihon")!;
  const { lines, fontSize } = headline(post?.title.trim() || "つみほんブログ");
  return articleCover(
    genreColors[genre.slug],
    genre.name,
    <GenreArt genre={genre} print />,
    lines,
    fontSize,
  );
}
