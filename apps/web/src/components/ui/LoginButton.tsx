"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { signInWithRedirect } from "aws-amplify/auth";
import BookshopCat from "./BookshopCat";
import Image from "next/image";
import { createPortal } from "react-dom";

type Props = {
  label?: ReactNode;
  className?: string;
};

export default function LoginButton({ label = "ログイン", className }: Props) {
  const [isOpen, setOpen] = useState(false);
  const [loginError, setLoginError] = useState(false);
  const titleId = useId();
  const dialogOverlayRef = useRef<HTMLDialogElement>(null);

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
    dialogOverlayRef.current?.showModal();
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
    setLoginError(false);
    try {
      await signInWithRedirect({ provider: "Google" });
    } catch {
      setLoginError(true);
    }
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setLoginError(false);
          setOpen(true);
        }}
        className={
          className ??
          "rounded-md bg-[#344941] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#263a33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60736a] focus-visible:ring-offset-2"
        }
      >
        {label}
      </button>

      {isOpen &&
        createPortal(
          <dialog
            ref={dialogOverlayRef}
            className="login-confirm"
            aria-labelledby={titleId}
            aria-describedby={`${titleId}-description`}
            onClose={() => setOpen(false)}
            onClick={(event) => {
              event.stopPropagation();
              if (event.target === event.currentTarget)
                event.currentTarget.close();
            }}
          >
            <div className="auth-panel">
              <div className="auth-scene">
                <BookshopCat pose="welcome" />
              </div>
              <div className="auth-body">
                <h2 id={titleId}>つみほんへようこそ</h2>
                <p id={`${titleId}-description`}>
                  Googleアカウントでログインして、
                  <br />
                  あなたの本棚を開きましょう。
                </p>
                {loginError && (
                  <p role="alert">
                    ログインを開始できませんでした。もう一度お試しください。
                  </p>
                )}
                <button
                  type="button"
                  className="login-google"
                  onClick={handleGoogleLogin}
                >
                  <Image src="/google_logo.svg" alt="" width={22} height={20} />
                  Googleでログイン
                </button>
                <button
                  type="button"
                  className="login-close"
                  onClick={() => dialogOverlayRef.current?.close()}
                >
                  閉じる
                </button>
              </div>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
