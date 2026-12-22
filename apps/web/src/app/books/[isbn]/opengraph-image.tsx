import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { getBookDetailsByIsbn } from "@/lib/getBookDetailsByIsbn";
import { isValidIsbn } from "@/lib/isValidIsbn";
import Bookplate from "./Bookplate";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 86400;

const gold = "#efc77d";
const characters = new Intl.Segmenter("ja");
const units = (char: string) =>
  /^[a-vxyz0-9 .,!:;-]$/.test(char) && char !== "m" ? 0.65 : 1;
const lineWidth = (chars: string[]) =>
  chars.reduce((sum, c) => sum + units(c), 0);

// Balance the lines by visual width, keeping opening and closing marks
// with the words they belong to. Only the image abbreviates very long titles.
function titleLayout(title: string) {
  const glyphs = Array.from(
    characters.segment(title.trim().replace(/\s+/g, " ")),
    ({ segment }) => segment,
  );
  const lines: string[] = [];
  while (glyphs.length && lines.length < 4) {
    const width = lineWidth(glyphs);
    const target = Math.min(14, width / Math.ceil(width / 14));
    let used = 0;
    let end = 0;
    while (end < glyphs.length && used < target - 0.01) {
      used += units(glyphs[end++]);
    }
    if (lines.length === 3 && end < glyphs.length) {
      lines.push(
        glyphs
          .slice(0, end - 1)
          .join("")
          .trimEnd() + "…",
      );
      break;
    }
    while (
      end > 1 &&
      end < glyphs.length &&
      (/[「『（【〈《]/.test(glyphs[end - 1]) ||
        /[、。！？」』）】〉》っゃゅょッャュョー]/.test(glyphs[end]))
    ) {
      end--;
    }
    lines.push(glyphs.splice(0, end).join("").trim());
  }
  const longest = Math.max(
    1,
    ...lines.map((line) => lineWidth(Array.from(line))),
  );
  return { lines, fontSize: Math.min(78, Math.floor(575 / longest)) };
}

export default async function BookImage({
  params,
}: {
  params: Promise<{ isbn: string }>;
}) {
  const { isbn } = await params;
  if (!isValidIsbn(isbn)) notFound();
  const book = await getBookDetailsByIsbn(isbn);
  if (!book) notFound();

  const font = await readFile(
    join(process.cwd(), "src/app/blog/NotoSerifJP-SemiBold.otf"),
  );
  const { lines, fontSize } = titleLayout(book.title);
  const author = book.author?.trim() || book.publisherName?.trim();

  return new ImageResponse(
    (
      <div
        lang="ja-JP"
        style={{
          display: "flex",
          ...size,
          color: "#fff5db",
          fontFamily: "Noto Serif JP",
        }}
      >
        <Bookplate isbn={isbn} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "absolute",
            left: 515,
            top: 48,
            width: 625,
            height: 465,
          }}
        >
          <svg width="190" height="42" viewBox="0 0 190 42">
            <path stroke={gold} d="M0 21h57m76 0h57" />
            <path
              fill={gold}
              d="M95 0q2 17 16 21-14 4-16 21-2-17-16-21Q93 17 95 0M68 14l4 7-4 7-4-7Zm54 0 4 7-4 7-4-7Z"
            />
          </svg>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              fontSize,
              lineHeight: 1.32,
              marginTop: 27,
            }}
          >
            {lines.map((line, i) => (
              <span key={i} style={{ whiteSpace: "nowrap" }}>
                {line}
              </span>
            ))}
          </div>
          {author && (
            <span
              style={{
                display: "block",
                maxWidth: 582,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                marginTop: 25,
                fontSize: Math.max(
                  29,
                  Math.min(40, Math.floor(560 / author.length)),
                ),
                color: "#ffdfab",
              }}
            >
              {author}
            </span>
          )}
        </div>
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 509,
            left: 515,
            width: 625,
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
            color: gold,
            fontSize: 30,
            letterSpacing: 6,
          }}
        >
          <div style={{ width: 88, height: 1, background: gold }} />
          つみほん
          <div style={{ width: 88, height: 1, background: gold }} />
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Noto Serif JP", data: font, weight: 600 }] },
  );
}
