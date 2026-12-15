"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import LoginButton from "./LoginButton";

type Props = {
  children: ReactNode;
  description: string;
};

export default function RequireLogin({ children, description }: Props) {
  const { user, isLoading } = useAuth();

  if (!isLoading && user) return children;

  return (
    <div className="mx-auto max-w-155 px-5 pt-10 pb-20 text-[#293630] sm:px-8 sm:pt-16">
      <section
        aria-labelledby="login-required-title"
        className="rounded-xl border border-[#344941]/15 bg-[#faf9f5] p-5 sm:p-8"
      >
        {isLoading ? (
          <h1
            id="login-required-title"
            aria-live="polite"
            className="text-sm text-[#526158]"
          >
            ログイン状態を確認中…
          </h1>
        ) : (
          <>
            <h1
              id="login-required-title"
              className="font-serif-jp text-2xl font-semibold leading-snug sm:text-3xl"
            >
              ログインが必要です
            </h1>
            <p className="mt-3 text-sm leading-7 text-[#526158]">
              {description}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
              <LoginButton label="ログイン" />
              <Link
                href="/books/search"
                className="inline-flex min-h-11 items-center text-sm text-[#43584e] underline decoration-[#43584e]/45 underline-offset-4 hover:decoration-current"
              >
                本を探す
              </Link>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
