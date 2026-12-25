const noImage = /\/noimage(?:_\d+)?\.(?:gif|jpe?g|png)(?:[?#]|$)/i;

export function getBookCover(imageUrl?: string | null) {
  const url = imageUrl?.trim();
  return url && !noImage.test(url) ? url : undefined;
}

// Rakuten limits the longer edge. Keep the stored URL intact for retries.
export function largerBookCover(url: string, size: number) {
  if (
    !url.startsWith("https://thumbnail.image.rakuten.co.jp/") ||
    /[\s,]/.test(url)
  ) {
    return url;
  }

  return url.replace(
    /^([^#]*?[?&]_ex=)(\d+)x(\d+)(?=[&#]|$)/,
    (match, prefix, width, height) =>
      width === height && Number(width) < size
        ? `${prefix}${size}x${size}`
        : match,
  );
}
