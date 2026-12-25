"use client";

import { useState, type ReactNode } from "react";
import { getBookCover, largerBookCover } from "@/lib/bookCover";

// Long-edge limits for standard and high-density displays.
const sizes = {
  shelf: [240, 480],
  detail: [480, 720],
  record: [300, 600],
} as const;

type Props = {
  imageUrl?: string | null;
  variant: keyof typeof sizes;
  alt: string;
  width: number;
  height: number;
  className: string;
  children: ReactNode;
};

export default function BookCoverImage({
  imageUrl,
  variant,
  children,
  alt,
  ...props
}: Props) {
  const [failure, setFailure] = useState<{
    url: string;
    originalFailed: boolean;
  }>();
  const original = getBookCover(imageUrl);
  if (!original) return children;
  const retry = failure?.url === original;
  if (retry && failure.originalFailed) return children;

  const [standard, dense] = sizes[variant];
  const high = largerBookCover(original, dense);
  const src = retry ? original : largerBookCover(original, standard);
  const srcSet = !retry && high !== src ? `${src} 1x, ${high} 2x` : undefined;

  const handleFailure = (image: HTMLImageElement) => {
    setFailure({
      url: original,
      originalFailed: retry || high === original || image.currentSrc === original,
    });
  };

  return (
    // next/image discards custom srcSet when global optimization is disabled.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      key={srcSet ?? src}
      alt={alt}
      loading={variant === "detail" ? "eager" : "lazy"}
      fetchPriority={variant === "detail" ? "high" : "auto"}
      decoding="async"
      srcSet={srcSet}
      src={src}
      onError={(event) => handleFailure(event.currentTarget)}
      ref={(image) => {
        // The server-rendered image may have failed before hydration.
        if (image?.complete && !image.naturalWidth) handleFailure(image);
      }}
    />
  );
}
