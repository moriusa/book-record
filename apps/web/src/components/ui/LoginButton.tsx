"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { signInWithRedirect } from "aws-amplify/auth";
import Image from "next/image";
import { createPortal } from "react-dom";

type Props = {
  label?: ReactNode;
  className?: string;
};

export default function LoginButton({ label = "ログイン", className }: Props) {
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const isOpen = Boolean(portal);
  const dialogOverlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const updateDialogViewport = () => {
      const overlay = dialogOverlayRef.current;
      if (!overlay) return;

      const viewport = window.visualViewport;
      if (!viewport) {
        overlay.style.transform = "";
        overlay.style.width = "100vw";
        overlay.style.height = "100dvh";
        return;
      }

      overlay.style.transform = `translate(${viewport.offsetLeft}px, ${viewport.offsetTop}px)`;
      overlay.style.width = `${viewport.width}px`;
      overlay.style.height = `${viewport.height}px`;
    };

    updateDialogViewport();
    window.visualViewport?.addEventListener("resize", updateDialogViewport);
    window.visualViewport?.addEventListener("scroll", updateDialogViewport);

    return () => {
      window.visualViewport?.removeEventListener(
        "resize",
        updateDialogViewport,
      );
      window.visualViewport?.removeEventListener(
        "scroll",
        updateDialogViewport,
      );
    };
  }, [isOpen]);

  const handleGoogleLogin = async () => {
    await signInWithRedirect({
      provider: "Google",
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={(event) =>
          setPortal(event.currentTarget.closest("dialog") ?? document.body)
        }
        className={
          className ??
          "rounded-md bg-[#344941] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#263a33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60736a] focus-visible:ring-offset-2"
        }
      >
        {label}
      </button>

      {portal &&
        createPortal(
          <div
            ref={dialogOverlayRef}
            className="fixed left-0 top-0 z-50 flex items-center justify-center bg-[#1e2b26]/45 p-5 backdrop-blur-[3px]"
            style={{ width: "100vw", height: "100dvh" }}
            role="dialog"
            aria-modal="true"
            aria-label="本棚をはじめる"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                setPortal(null);
              }
            }}
            onClick={() => setPortal(null)}
          >
            <div
              className="w-full max-w-102.5 border border-[#293630]/10 bg-[#f7f5ef] p-7 shadow-[0_24px_60px_rgb(43_56_50/20%)] sm:p-9"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="ribbon" aria-hidden="true" />
              <h2 className="mt-2 font-serif-jp text-2xl font-medium text-[#293630]">
                本棚をはじめる
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#6d7872]">
                Googleアカウントでログインすると、あなたの本棚を作成できます。
              </p>
              <button
                type="button"
                autoFocus
                onClick={handleGoogleLogin}
                className="mt-7 flex w-full items-center justify-center gap-3 rounded-md border border-[#293630]/15 bg-white px-5 py-3.5 text-sm text-[#405048] transition-colors hover:bg-[#f3f1eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60736a]"
              >
                <Image src="/google_logo.svg" alt="" width={22} height={20} />
                Googleでログイン
              </button>

              <button
                type="button"
                onClick={() => setPortal(null)}
                className="mt-3 w-full rounded-md px-4 py-2.5 text-xs text-[#748078] transition hover:bg-[#eeece5] hover:text-[#293630]"
              >
                閉じる
              </button>
            </div>
          </div>,
          portal,
        )}
    </>
  );
}
