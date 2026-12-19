import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getBlogPost } from "@/lib/microcms";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const titleSegmenter = new Intl.Segmenter("ja");

function getTitleFontSize(title: string) {
  let fullWidthLength = 0;
  for (const { segment } of titleSegmenter.segment(title)) {
    fullWidthLength += /^[\x20-\x7e]$/.test(segment) ? 0.65 : 1;
  }
  return Math.max(44, Math.min(72, Math.floor(84 - fullWidthLength * 0.42)));
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, font] = await Promise.all([
    getBlogPost(slug),
    readFile(join(process.cwd(), "src/app/blog/NotoSerifJP-SemiBold.otf")),
  ]);
  const title = post?.title.trim() || "つみほんブログ";
  const category = Array.isArray(post?.category) ? post.category[0] : undefined;

  return new ImageResponse(
    <div
      lang="ja-JP"
      style={{
        display: "flex",
        width: size.width,
        height: size.height,
        padding: 28,
        background: "#f8f5ee",
        color: "#f8f5ee",
        fontFamily: "Noto Serif JP",
        fontWeight: 600,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          padding: "40px 58px 36px",
          background: "#20372f",
          borderBottom: "3px solid #b56d48",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            height: 34,
            flexShrink: 0,
            color: "#e9e3d7",
            fontSize: 23,
            letterSpacing: 1,
          }}
        >
          <span
            style={{
              display: "flex",
              width: 40,
              height: 3,
              background: "#b56d48",
            }}
          />
          {category && <span>{category}</span>}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flex: 1,
            minHeight: 0,
            padding: "22px 0",
          }}
        >
          <div
            style={{
              display: "block",
              width: "100%",
              fontSize: getTitleFontSize(title),
              lineHeight: 1.34,
              overflowWrap: "anywhere",
              lineClamp: 5,
            }}
          >
            {title}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexShrink: 0,
            borderTop: "1px solid #849487",
            paddingTop: 16,
            color: "#e9e3d7",
            fontSize: 25,
            letterSpacing: 1,
          }}
        >
          つみほんブログ
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Noto Serif JP", data: font, weight: 600, style: "normal" },
      ],
    },
  );
}
