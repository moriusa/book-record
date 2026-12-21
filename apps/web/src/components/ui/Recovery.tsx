"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RiRefreshLine } from "react-icons/ri";
import MastIcon from "@/components/layout/MastIcon";
import StationScene, { Lantern } from "./StationScene";
import styles from "./Recovery.module.css";

type Retry = () => Promise<unknown> | void;

function RetryButton({ onRetry }: { onRetry?: Retry }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className={styles.retry}
      disabled={pending}
      aria-busy={pending}
      onClick={() => {
        if (!onRetry) {
          window.location.reload();
          return;
        }
        startTransition(async () => {
          await onRetry();
        });
      }}
    >
      <RiRefreshLine aria-hidden="true" />
      {pending ? "読み込み中…" : "もう一度試す"}
    </button>
  );
}

export function PageError({
  title = "ページを開けませんでした",
  onRetry,
}: {
  title?: string;
  onRetry?: Retry;
}) {
  return (
    <section className={styles.page} aria-labelledby="recovery-title">
      <StationScene />
      <div className={styles.message}>
        <div role="alert">
          <h1 id="recovery-title">{title}</h1>
        </div>
        <p>
          少し時間をおいて、
          <wbr />
          もう一度お試しください。
        </p>
        <div className={styles.actions}>
          <RetryButton onRetry={onRetry} />
          <Link href="/" prefetch={false}>
            <MastIcon item="/" />
            ホームへ戻る
          </Link>
        </div>
        <p className={styles.help}>
          解決しないときは、
          <Link href="/contact" prefetch={false}>
            お問い合わせ
          </Link>
          へ
        </p>
      </div>
    </section>
  );
}

export function LoadError({
  children,
  onRetry,
}: {
  children: string;
  onRetry?: Retry;
}) {
  const router = useRouter();
  return (
    <div className={styles.notice}>
      <div className={styles.strip}>
        <Lantern />
        <div>
          <p role="alert">{children}</p>
          <p>少し時間をおいて、もう一度お試しください。</p>
        </div>
        <RetryButton onRetry={onRetry ?? (() => router.refresh())} />
      </div>
    </div>
  );
}
