"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { Bookplate } from "./ListArt";
import styles from "./lists.module.css";

type DialogProps = {
  className?: string;
  illustration?: ReactNode;
  describedBy?: string;
  heading: string;
  action: string;
  pending: boolean;
  error: boolean | string;
  onConfirm: () => void;
  onDismiss: () => void;
  children?: ReactNode;
  disabled?: boolean;
  destructive?: boolean;
};

export function ListDialog({
  className = "",
  illustration,
  describedBy,
  heading,
  action,
  pending,
  error,
  onConfirm,
  onDismiss,
  children,
  disabled,
  destructive,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`${styles.dialog} ${className}`}
      aria-labelledby={id}
      aria-describedby={describedBy}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onDismiss();
      }}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!pending && !disabled) onConfirm();
        }}
      >
        {illustration}
        <h2 id={id}>{heading}</h2>
        {children}
        {error && (
          <p role="alert">
            {typeof error === "string"
              ? error
              : "変更を保存できませんでした。もう一度お試しください。"}
          </p>
        )}
        <div className={styles.buttons}>
          <button type="button" onClick={onDismiss} disabled={pending}>
            キャンセル
          </button>
          <button
            className={destructive ? styles.danger : styles.primary}
            type="submit"
            disabled={pending || disabled}
          >
            {pending ? "処理中…" : action}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export function NameDialog({
  title,
  onTitleChange,
  rename = false,
  ...props
}: Pick<DialogProps, "pending" | "error" | "onConfirm" | "onDismiss"> & {
  title: string;
  onTitleChange: (title: string) => void;
  rename?: boolean;
}) {
  return (
    <ListDialog
      {...props}
      heading={rename ? "リスト名を変更" : "新しいリストを作る"}
      action={rename ? "保存する" : "作成する"}
      disabled={!title.trim()}
    >
      <div className={styles.sample}>
        <Bookplate title={title} />
        <div>
          <p>{title.trim() || "リスト名に合わせた装丁に"}</p>
        </div>
      </div>
      <label className={styles.field}>
        <span>
          リスト名 <small aria-hidden="true">{title.length} / 80</small>
        </span>
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          maxLength={80}
          placeholder="例：雨の日に読みたい本"
          required
        />
      </label>
      <p>
        {rename
          ? "名前によって装丁が変わることがあります。"
          : "あとから名前の変更や削除ができます。"}
      </p>
    </ListDialog>
  );
}
