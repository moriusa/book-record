"use client";

import { useEffect } from "react";

export default function RakutenProductEmbedSizing() {
  useEffect(() => {
    const frames = document.querySelectorAll<HTMLIFrameElement>(
      "#blog-article-content .blog-rakuten-embed iframe",
    );
    if (!frames.length) return;

    const cleanups = Array.from(frames, (frame) => {
      let observer: ResizeObserver | undefined;
      const fitToContent = () => {
        observer?.disconnect();
        const content = frame.contentDocument?.getElementById(
          "rakuten-product-content",
        );
        if (!content) return;

        const updateSize = () => {
          const { width, height } = content.getBoundingClientRect();
          frame.style.width = `${Math.ceil(width)}px`;
          frame.style.height = `${Math.ceil(height)}px`;
        };
        updateSize();
        observer = new ResizeObserver(updateSize);
        observer.observe(content);
      };

      frame.addEventListener("load", fitToContent);
      fitToContent();
      return () => {
        observer?.disconnect();
        frame.removeEventListener("load", fitToContent);
      };
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}
