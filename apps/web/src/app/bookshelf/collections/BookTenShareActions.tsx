"use client";

import { useState, type RefObject } from "react";
import { RiDownloadLine } from "react-icons/ri";
import { rakutenNoImageUrl } from "@/components/ui/BookCard";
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
    ...items.map(({ imageUrl }) => {
      const url = imageUrl?.trim();
      if (!url || rakutenNoImageUrl.test(url)) return null;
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

const downloadCard = (blob: Blob) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${CARD_TITLE}.png`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
};

const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

const saveOrShareCard = async (blob: Blob) => {
  const file = new File([blob], `${CARD_TITLE}.png`, { type: "image/png" });

  if (isIOS() && navigator.canShare?.({ files: [file] })) {
    await navigator.share({
      files: [file],
      title: CARD_TITLE,
    });
    return "shared" as const;
  }

  downloadCard(blob);
  return "downloaded" as const;
};

export default function BookTenShareActions({ items, plateRef }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const [isCreatingCard, setIsCreatingCard] = useState(false);

  const saveCard = async () => {
    if (!plateRef.current || items.length !== SIZE || isCreatingCard) return;
    setMessage(null);
    setIsCreatingCard(true);

    try {
      const card = await createShareCard(items, plateRef.current);
      const saveMethod = await saveOrShareCard(card);
      setMessage(
        saveMethod === "shared"
          ? "共有メニューから「画像を保存」を選ぶと、写真アプリに保存できます。"
          : "画像をダウンロードしました。",
      );
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      setMessage(
        error instanceof Error ? error.message : "画像を作成できませんでした。",
      );
    } finally {
      setIsCreatingCard(false);
    }
  };

  return (
    <>
      <p>
        本棚を正方形の画像で保存できます。
        <br />
        読書記録や感想は入りません。
      </p>
      <button
        type="button"
        className={styles.action}
        onClick={saveCard}
        disabled={isCreatingCard}
      >
        <RiDownloadLine aria-hidden="true" />
        {isCreatingCard ? "画像を作成中…" : "画像を保存・共有"}
      </button>
      <p role="status" className={styles.note}>
        {message ??
          "iPhoneでは、共有メニューの「画像を保存」から写真アプリに保存できます。"}
      </p>
    </>
  );
}
