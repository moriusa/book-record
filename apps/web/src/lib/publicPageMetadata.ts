import type { Metadata } from "next";

export const cardSize = { width: 1200, height: 630 };
export const homeImage = {
  url: "/opengraph-image",
  alt: "つみほん｜読みたい本も、読んだ本も、自分だけの本棚に。書斎の鍵を預かる看板猫",
};

type Preview = {
  title: string;
  description: string;
  path: string;
  image?: { url: string; alt: string };
  kind?: "website" | "book" | { publishedTime: string; modifiedTime: string };
};

// Both crawlers should see the same title, image, and accessible description.
export function shareMetadata({
  title,
  description,
  path,
  image = homeImage,
  kind = "website",
}: Preview): Pick<Metadata, "openGraph" | "twitter"> {
  const images = [{ ...image, ...cardSize, type: "image/png" }];
  const card = { title, description, images };
  return {
    openGraph: {
      ...card,
      siteName: "つみほん",
      locale: "ja_JP",
      url: path,
      ...(typeof kind === "object"
        ? { type: "article", ...kind }
        : { type: kind }),
    },
    twitter: { card: "summary_large_image", ...card },
  };
}

export function publicPageMetadata(preview: Preview): Metadata {
  return {
    title: preview.title,
    description: preview.description,
    alternates: { canonical: preview.path },
    ...shareMetadata(preview),
  };
}
