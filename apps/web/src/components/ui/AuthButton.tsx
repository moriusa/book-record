"use client";

import { useId, useRef, useState } from "react";
import MastIcon from "../layout/MastIcon";
import BookshopCat from "./BookshopCat";
import LoginButton from "./LoginButton";
import { useAuth } from "../providers/AuthProvider";

type Props = {
  compact?: boolean;
  onLoggedOut?: () => void;
};

export default function AuthButton({ compact = false, onLoggedOut }: Props) {
  const { user, isLoading, logout } = useAuth();
  const dialog = useRef<HTMLDialogElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setLogoutError(false);
    try {
      await logout();
      dialog.current?.close();
      onLoggedOut?.();
    } catch {
      setLogoutError(true);
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (isLoading) return null;
  if (!user) return <LoginButton />;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label="ログアウト"
        title={compact ? "ログアウト" : undefined}
        className={compact ? "site-logout compact" : "site-logout"}
        onClick={() => {
          setLogoutError(false);
          dialog.current?.showModal();
          cancelButton.current?.focus();
        }}
      >
        <MastIcon item="logout" />
        <span>ログアウト</span>
      </button>
      <dialog
        ref={dialog}
        className="logout-confirm"
        aria-labelledby={titleId}
        aria-describedby={`${titleId}-description`}
        onCancel={(event) => {
          if (isLoggingOut) event.preventDefault();
        }}
        onClick={(event) => {
          if (!isLoggingOut && event.target === event.currentTarget)
            dialog.current?.close();
        }}
      >
        <div className="auth-panel">
          <div className="auth-scene">
            <BookshopCat pose="farewell" />
          </div>
          <div className="auth-body">
            <h2 id={titleId}>ログアウトしますか？</h2>
            <p id={`${titleId}-description`}>
              本棚や読書記録はそのまま残ります。
              <br />
              次回は同じGoogleアカウントで
              <br />
              ログインしてください。
            </p>
            {logoutError && (
              <p role="alert">
                ログアウトできませんでした。通信状態を確認して、もう一度お試しください。
              </p>
            )}
            <div className="logout-actions">
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={handleLogout}
              >
                <MastIcon item="logout" />
                {isLoggingOut ? "ログアウト中…" : "ログアウトする"}
              </button>
              <button
                ref={cancelButton}
                type="button"
                disabled={isLoggingOut}
                onClick={() => dialog.current?.close()}
              >
                キャンセル
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
