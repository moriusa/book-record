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

  const [font, illustration] = await Promise.all([
    readFile(join(process.cwd(), "src/app/blog/NotoSansJP.ttf")),
    readFile(join(process.cwd(), "public", result.illustration.slice(1))),
  ]);

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        padding: 45,
        background: "#eeeadf",
        color: "#293630",
        fontFamily: "Noto Sans JP",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          width: "100%",
          height: "100%",
          padding: "48px 42px",
          gap: 12,
          border: "1px solid #d8d4c8",
          borderRadius: 22,
          background: "#fcfaf5",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 650 }}>
          <span style={{ fontSize: 25, color: "#526158" }}>
            読書タイプ診断の結果
          </span>
          <span
            style={{
              marginTop: 23,
              fontSize: result.name.length > 12 ? 46 : 53,
              letterSpacing: -1,
              lineHeight: 1.35,
            }}
          >
            {result.name}
          </span>
          <span style={{ marginTop: 46, fontSize: 24, color: "#526158" }}>
            つみほん
          </span>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            width: 350,
            height: 350,
            borderRadius: 175,
            background: "#eeeee4",
          }}
        >
          {/* ImageResponse renders the local PNG from a data URL. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt=""
            src={`data:image/png;base64,${illustration.toString("base64")}`}
            width={350}
            height={350}
            style={{ objectFit: "contain" }}
          />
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
