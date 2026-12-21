"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import MastIcon from "../layout/MastIcon";
import LoginButton from "./LoginButton";
import ShelfInvitation, { LibraryKey } from "./ShelfInvitation";
import styles from "./RequireLogin.module.css";
import ReadingLoader from "./ReadingLoader";

type Props = {
  children: ReactNode;
  title: string;
  description: ReactNode;
};

export default function RequireLogin({ children, title, description }: Props) {
  const { user, isLoading } = useAuth();

  if (isLoading)
    return <ReadingLoader>ログイン状態を確認しています</ReadingLoader>;
  if (user) return children;

  return (
    <section aria-labelledby="login-required-title" className={styles.spread}>
      <div className={styles.plate}>
        <ShelfInvitation />
      </div>
      <div className={styles.page}>
        <p className={styles.caption}>ログインが必要です</p>
        <h1 id="login-required-title">{title}</h1>
        <p className={styles.description}>{description}</p>
        <LoginButton
          className={styles.login}
          label={
            <>
              <svg aria-hidden="true" viewBox="-15 -15 30 30">
                <LibraryKey />
              </svg>
              Googleでログイン
            </>
          }
        />
        <p className={styles.privacy}>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <rect x="3.5" y="8" width="13" height="10" rx="1.5" />
            <path d="M6 8V6a4 4 0 0 1 8 0v2m-4 3v4" />
          </svg>
          利用は無料<span aria-hidden="true">・</span>本棚は非公開
        </p>
        <Link href="/books/search" className={styles.search}>
          <MastIcon item="/books/search" />
          ログインせずに本を探す
          <svg
            aria-hidden="true"
            viewBox="0 0 20 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M1 6h17l-5-5m5 5-5 5" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
