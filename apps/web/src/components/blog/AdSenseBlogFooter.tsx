"use client";

import Script from "next/script";
import { useRef } from "react";

type Props = {
  publisherId: string;
  slot: string;
};

export default function AdSenseBlogFooter({ publisherId, slot }: Props) {
  const requested = useRef(false);
  const ad = useRef<HTMLModElement>(null);
  const client = `ca-${publisherId}`;

  const requestAd = () => {
    if (!ad.current || requested.current) return;
    requested.current = true;

    const browser = window as Window & {
      adsbygoogle?: Record<string, never>[];
    };
    try {
      (browser.adsbygoogle ??= []).push({});
    } catch (error) {
      console.warn("AdSense の広告を読み込めませんでした。", error);
    }
  };

  return (
    <section
      aria-label="広告"
      className="mt-12 border-t border-[#293630]/12 pt-8 sm:mt-16"
    >
      <p className="mb-3 text-xs tracking-[0.08em] text-[#75817a]">広告</p>
      <ins
        ref={ad}
        className="adsbygoogle blog_footer_ad"
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slot}
      />
      <Script
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
        strategy="lazyOnload"
        crossOrigin="anonymous"
        onReady={requestAd}
      />
    </section>
  );
}
