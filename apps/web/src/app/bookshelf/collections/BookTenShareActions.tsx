"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import NextImage from "next/image";
import {
  RiDownloadLine,
  RiImageLine,
  RiShareLine,
  RiArrowLeftLine,
} from "react-icons/ri";
import { getBookCover, largerBookCover } from "@/lib/bookCover";
import type { BookCollectionItem } from "@/types/collection";
import { bindings, CARD_TITLE, SIZE, slot } from "./TenPlate";
import styles from "./ten.module.css";

type Props = {
  items: BookCollectionItem[];
  plateRef: RefObject<SVGSVGElement | null>;
};

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function drawBook(
  context: CanvasRenderingContext2D,
  item: BookCollectionItem,
  index: number,
  image: HTMLImageElement | null,
) {
  const { x, y, width, height } = slot(index);
  context.save();
  context.shadowColor = "#00141199";
  context.shadowBlur = 9;
  context.shadowOffsetX = 4;
  context.shadowOffsetY = 3;
  if (image) {
    const scale = Math.min(
      width / image.naturalWidth,
      height / image.naturalHeight,
    );
    const w = image.naturalWidth * scale,
      h = image.naturalHeight * scale;
    context.drawImage(image, x + (width - w) / 2, y + height - h, w, h);
  } else {
    context.fillStyle = bindings[index % bindings.length];
    context.fillRect(x, y, width, height);
    context.shadowColor = "transparent";
    context.strokeStyle = "#edc785";
    context.lineWidth = 2;
    context.strokeRect(x + 9, y + 9, width - 18, height - 18);
    const center = x + width / 2;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "21px serif";
    context.fillStyle = "#edc785";
    for (const offset of [30, height - 30])
      context.fillText("✦", center, y + offset);
    context.font = '600 23px "Noto Serif JP","Yu Mincho",serif';
    context.fillStyle = "#fff8e6";
    const text = Array.from(item.title.trim());
    const lines = Math.max(1, Math.min(4, Math.ceil(text.length / 5)));
    const columns = Math.min(5, Math.ceil(text.length / lines));
    for (let i = 0; i < lines; i++) {
      const last = i === 3 && text.length > 20;
      const line =
        text
          .slice(i * columns, i * columns + (last ? columns - 1 : columns))
          .join("") + (last ? "…" : "");
      context.fillText(
        line,
        center,
        y + height / 2 + (i - (lines - 1) / 2) * 32,
        width - 28,
      );
    }
  }
  context.restore();
}

async function createShareCard(
  items: BookCollectionItem[],
  plate: SVGSVGElement,
) {
  // Serialize only the decorative plate. Covers are fetched via the existing same-origin proxy.
  const svg = new XMLSerializer().serializeToString(plate);
  const [background, ...images] = await Promise.all([
    loadImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)),
    ...items.map(async ({ imageUrl }) => {
      const url = getBookCover(imageUrl);
      if (!url) return null;
      // Each cover occupies up to 234 × 1.2 pixels in the exported PNG.
      const large = largerBookCover(url, 300);
      const image = await loadImage(
        `/api/book-cover?url=${encodeURIComponent(large)}`,
      );
      if (image || large === url) return image;
      return loadImage(`/api/book-cover?url=${encodeURIComponent(url)}`);
    }),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1200;
  const context = canvas.getContext("2d");
  if (!context || !background) throw new Error("画像を作成できませんでした。");
  context.scale(1.2, 1.2);
  context.drawImage(background, 0, 0, 1000, 1000);
  items.forEach((item, index) =>
    drawBook(context, item, index, images[index] ?? null),
  );
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) throw new Error("画像を作成できませんでした。");
  return blob;
}

type Card = { file: File; url: string; shareable: boolean };

export default function BookTenShareActions({ items, plateRef }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [card, setCard] = useState<Card | null>(null);
  const [feedback, setFeedback] = useState("");
  const [sharing, setSharing] = useState(false);
  const [selection, setSelection] = useState<BookCollectionItem[] | null>(null);

  // A second tap on the finished card keeps the native share sheet within a user gesture.
  useEffect(() => {
    if (!selection || !plateRef.current) return;
    let cancelled = false;
    let url: string | undefined;
    createShareCard(selection, plateRef.current)
      .then((blob) => {
        if (cancelled) return;
        const file = new File([blob], `${CARD_TITLE}.png`, {
          type: "image/png",
        });
        const shareable =
          !!navigator.share && !!navigator.canShare?.({ files: [file] });
        url = URL.createObjectURL(file);
        setCard({ file, url, shareable });
      })
      .catch(() => {
        if (!cancelled)
          setFeedback(
            "画像を作れませんでした。本棚に戻って、もう一度お試しください。",
          );
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [selection, plateRef]);

  const share = async () => {
    if (!card || sharing) return;
    setFeedback("");
    setSharing(true);
    try {
      await navigator.share({ files: [card.file], title: CARD_TITLE });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setFeedback(
          "共有メニューを開けませんでした。「画像を保存」から保存してお使いください。",
        );
      }
    } finally {
      setSharing(false);
    }
  };

  return (
    <>
      <p>
        10冊の表紙を、一枚の正方形の画像に。
        <br />
        感想や評価は入りません。
      </p>
      <button
        type="button"
        className={styles.action}
        aria-haspopup="dialog"
        onClick={() => {
          if (!plateRef.current || items.length !== SIZE) return;
          dialog.current?.showModal();
          setSelection(items);
        }}
      >
        <RiImageLine aria-hidden="true" />
        画像を保存・共有
      </button>
      <p className={styles.note}>次の画面で仕上がりを確認できます。</p>
      <dialog
        ref={dialog}
        className={styles.proof}
        aria-labelledby="proof-title"
        onClose={() => {
          setSelection(null);
          setCard(null);
          setFeedback("");
        }}
      >
        <h2 id="proof-title">わたしの本10選</h2>
        {card ? (
          <NextImage
            src={card.url}
            alt="保存・共有する10冊の本棚"
            width={1200}
            height={1200}
            unoptimized
          />
        ) : null}
        <p role="status">
          {feedback ||
            (!card
              ? "表紙を並べています…"
              : "感想・評価を含まない正方形の画像です。")}
        </p>
        {card && (
          <div className={styles.exports}>
            <a download={card.file.name} href={card.url}>
              <RiDownloadLine aria-hidden="true" />
              画像を保存
            </a>
            {card.shareable && (
              <button type="button" onClick={share} disabled={sharing}>
                <RiShareLine aria-hidden="true" />
                共有する
              </button>
            )}
          </div>
        )}
        {card && !feedback && (
          <p className={styles.note}>
            {card.shareable
              ? "共有先は端末のメニューで選べます。"
              : "保存した画像をSNSの投稿に添付できます。"}
          </p>
        )}
        <button
          type="button"
          className={styles.back}
          onClick={() => dialog.current?.close()}
        >
          <RiArrowLeftLine aria-hidden="true" />
          10選に戻る
        </button>
      </dialog>
    </>
  );
}
