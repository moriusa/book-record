import { bindings, ReadingPlate } from "../../ReadingPlate";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { readingTypes } from "@/lib/readingQuiz";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return readingTypes.map(({ slug }) => ({ type: slug }));
}

export default async function ReadingResultImage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const result = readingTypes.find(({ slug }) => slug === type);
  if (!result) notFound();

  const font = await readFile(
    join(process.cwd(), "src/app/blog/NotoSansJP.ttf"),
  );

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        padding: 26,
        background: bindings[result.slug],
        color: "#fff5db",
        fontFamily: "Noto Sans JP",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: "0 42px",
          border: "2px solid #eaca89",
          gap: 38,
        }}
      >
        <ReadingPlate slug={result.slug} width={395} />
        <div style={{ display: "flex", flexDirection: "column", width: 624 }}>
          <span style={{ fontSize: 27, letterSpacing: 4, color: "#f5d597" }}>
            つみほん　｜　読書タイプ診断
          </span>
          <span
            style={{
              fontSize: Math.min(62, Math.floor(618 / result.name.length)),
              marginTop: 30,
              lineHeight: 1.45,
            }}
          >
            {result.name}
          </span>
          <span
            style={{
              borderTop: "1px solid #eaca89",
              marginTop: 32,
              paddingTop: 26,
              fontSize: 30,
              lineHeight: 1.65,
            }}
          >
            {result.habit}
          </span>
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Noto Sans JP", data: font, weight: 400, style: "normal" },
      ],
    },
  );
}
