import type { BlogPost } from "@/lib/microcms";

const dateFormat = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "long",
  day: "numeric",
});

export function getBlogPostDates({
  publishedAt,
  createdAt,
  revisedAt,
}: Pick<BlogPost, "publishedAt" | "createdAt" | "revisedAt">) {
  const publishedDate = new Date(publishedAt ?? createdAt);
  const published = {
    dateTime: publishedAt ?? createdAt,
    label: dateFormat.format(publishedDate),
  };

  if (revisedAt && Date.parse(revisedAt) > publishedDate.getTime()) {
    return {
      published,
      revised: {
        dateTime: revisedAt,
        label: dateFormat.format(new Date(revisedAt)),
      },
    };
  }

  return { published };
}
