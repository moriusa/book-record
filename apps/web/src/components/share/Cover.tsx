import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import { cardSize } from "@/lib/publicPageMetadata";

const gold = "#efc77d";
const paper = "#fff2d6";

// Satori handles typography. Render the nested React illustrations as a single
// SVG first so their components, clipping paths and mirrored poses survive.
async function illustration(art: ReactElement, width: number, height: number) {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const svg = renderToStaticMarkup(
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
    >
      {art}
    </svg>,
  );
  return "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
}

async function coverResponse(contents: ReactElement, background: string) {
  const font = await readFile(
    join(process.cwd(), "src/app/blog/NotoSerifJP-SemiBold.otf"),
  );
  return new ImageResponse(
    (
      <div
        lang="ja-JP"
        style={{
          ...cardSize,
          display: "flex",
          background,
          color: paper,
          fontFamily: "Noto Serif JP",
        }}
      >
        <svg width={1200} height={630} viewBox="0 0 1200 630">
          <g stroke={gold} fill="none">
            <rect x="17" y="17" width="1166" height="596" />
            <path
              strokeWidth="2"
              d="M55 29H1145q0 26 26 26v520q-26 0-26 26H55q0-26-26-26V55q26 0 26-26Z"
            />
          </g>
          {[
            [40, 40],
            [1160, 40],
            [40, 590],
            [1160, 590],
          ].map(([x, y]) => (
            <path
              key={x + "-" + y}
              transform={`translate(${x} ${y})`}
              fill={gold}
              d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12"
            />
          ))}
        </svg>
        {contents}
      </div>
    ),
    {
      ...cardSize,
      fonts: [{ name: "Noto Serif JP", data: font, weight: 600 }],
    },
  );
}

type Cover = {
  color: string;
  art: ReactElement;
  heading: string[];
  label: string;
  note?: string;
};

export async function frontispiece({
  color,
  art,
  heading,
  label,
  note,
}: Cover) {
  const src = await illustration(art, 548, 500);
  const size = Math.min(
    90,
    Math.floor(520 / Math.max(...heading.map((line) => line.length))),
  );
  return coverResponse(
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        display: "flex",
        alignItems: "center",
        paddingLeft: 54,
        ...cardSize,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse consumes inline SVG data. */}
      <img src={src} width={548} height={500} alt="" />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: 534,
        }}
      >
        <span style={{ fontSize: 29, color: gold, letterSpacing: 3 }}>
          {label}
        </span>
        <svg
          width={196}
          height={36}
          style={{ marginTop: 18, marginBottom: 25 }}
          viewBox="0 0 196 36"
        >
          <path stroke={gold} d="M0 18h65m66 0h65" />
          <path
            fill={gold}
            d="M98 0q1 15 13 18-12 3-13 18-1-15-13-18Q97 15 98 0M76 12l4 6-4 6-4-6Zm44 0 4 6-4 6-4-6Z"
          />
        </svg>
        {heading.map((line) => (
          <span
            key={line}
            style={{
              fontSize: size,
              lineHeight: 1.38,
              letterSpacing: heading.length === 1 ? 2 : 0,
              whiteSpace: "nowrap",
            }}
          >
            {line}
          </span>
        ))}
        {note && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              color: "#ffdfab",
              marginTop: 28,
              lineHeight: 1.5,
            }}
          >
            {note.split("\n").map((line) => (
              <span
                key={line}
                style={{
                  fontSize: Math.min(34, Math.floor(510 / line.length)),
                  whiteSpace: "nowrap",
                }}
              >
                {line}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>,
    color,
  );
}

export async function articleCover(
  color: string,
  category: string,
  art: ReactElement,
  lines: string[],
  fontSize: number,
) {
  const src = await illustration(art, 298, 164);
  return coverResponse(
    <div
      style={{
        position: "absolute",
        left: 86,
        top: 65,
        display: "flex",
        flexDirection: "column",
        width: 1028,
        height: 500,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 15,
          color: gold,
          letterSpacing: 2,
          fontSize: 30,
        }}
      >
        <svg width={30} height={40} viewBox="0 0 30 40">
          <path fill={gold} d="M1 0h28v39L15 29 1 39Z" />
          <path fill={color} d="M15 6q1 8 8 10-7 2-8 10-1-8-8-10Q14 14 15 6" />
        </svg>
        {category}
      </div>
      <div
        style={{
          display: "flex",
          height: 300,
          flexDirection: "column",
          justifyContent: "center",
          fontSize,
          lineHeight: 1.33,
        }}
      >
        {lines.map((line, i) => (
          <span key={i} style={{ whiteSpace: "nowrap" }}>
            {line}
          </span>
        ))}
      </div>
      <div
        style={{ display: "flex", height: 160, alignItems: "center", gap: 24 }}
      >
        <div
          style={{
            display: "flex",
            gap: 25,
            width: 706,
            alignItems: "center",
            marginTop: 42,
          }}
        >
          <span style={{ fontSize: 31, letterSpacing: 4, color: gold }}>
            つみほんブログ
          </span>
          <div
            style={{
              display: "flex",
              flexGrow: 1,
              height: 1,
              background: gold,
            }}
          />
          <svg width={45} height={34} viewBox="0 0 45 34">
            <path
              fill={gold}
              d="M15 0Q16 15 28 17Q16 19 15 34Q14 19 2 17Q14 15 15 0M38 10l5 7-5 7-5-7Z"
            />
          </svg>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- Rendered server-side by ImageResponse. */}
        <img src={src} width={298} height={164} alt="" />
      </div>
    </div>,
    color,
  );
}
