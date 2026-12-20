"use client";

import Link from "next/link";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { RiExternalLinkLine } from "react-icons/ri";
import MastIcon from "@/components/layout/MastIcon";
import ContactForm from "./ContactForm";
import Receipt from "./Receipt";
import type { Stamp } from "./contactFields";
import { googleFormEmbedUrl, useCustomForm } from "./destination";
import styles from "./contact.module.css";

export default function ContactPanel({ children }: { children: ReactNode }) {
  const [stamp, setStamp] = useState<Stamp | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef(stamp);

  useEffect(() => {
    if (previous.current === stamp) return;
    previous.current = stamp;
    const title = panel.current?.querySelector("h1");
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [stamp]);

  return (
    <div ref={panel} className={styles.page}>
      {stamp ? (
        <Receipt stamp={stamp} onWrite={() => setStamp(null)} />
      ) : (
        <>
          {children}
          <section
            aria-labelledby="contact-form-heading"
            className={styles.letter}
          >
            <div className={styles.sender}>
              <div className={styles.heading}>
                <h2 id="contact-form-heading">
                  <MastIcon item="/blog" />
                  入力フォーム
                </h2>
                {googleFormEmbedUrl && (
                  <a
                    href={googleFormEmbedUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Google フォームを別タブで開く"
                  >
                    <span>Google フォームを</span>別タブで開く
                    <RiExternalLinkLine aria-hidden="true" />
                  </a>
                )}
              </div>
              {!googleFormEmbedUrl ? (
                <p role="status">お問い合わせフォームを準備中です。</p>
              ) : (
                <p>内容を確認し、必要に応じて返信します。</p>
              )}
            </div>
            {useCustomForm ? (
              <>
                <noscript>
                  <p className={styles.sender}>
                    JavaScript が無効な場合は、上のリンクから Google
                    フォームを開いてください。
                  </p>
                </noscript>
                <ContactForm onSent={setStamp} />
              </>
            ) : (
              googleFormEmbedUrl && (
                <iframe
                  src={googleFormEmbedUrl}
                  title="つみほん お問い合わせフォーム"
                  loading="lazy"
                >
                  読み込んでいます…
                </iframe>
              )
            )}
            {googleFormEmbedUrl && (
              <div className={styles.privacy}>
                <span>パスワードは入力しないでください。</span>
                <Link href="/privacy">
                  <MastIcon item="/privacy" />
                  プライバシーポリシー
                </Link>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
