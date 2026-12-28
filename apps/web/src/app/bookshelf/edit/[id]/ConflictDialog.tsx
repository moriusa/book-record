"use client";

import { useEffect, useRef, useState } from "react";
import { bookStatusOptions } from "@/components/ui/StatusStamp";
import type { BookFormValues } from "@/components/ui/BookFormFields";
import styles from "./conflict.module.css";

function RecordPreview({ record }: { record: BookFormValues }) {
  return (
    <div className={styles.record}>
      <p>
        {bookStatusOptions.find(({ value }) => value === record.status)?.label}
        {" ・ "}
        {record.rating ? `評価 ${record.rating} / 5` : "未評価"}
        {record.completedAt && ` ・ 読了日 ${record.completedAt}`}
      </p>
      <p>{record.review || "感想・メモなし"}</p>
    </div>
  );
}

type Props = {
  current: BookFormValues;
  draft: BookFormValues;
  onContinue: () => void;
  onReload: () => void;
  onOverwrite: () => void;
};

export default function ConflictDialog({
  current,
  draft,
  onContinue,
  onReload,
  onOverwrite,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirm, setConfirm] = useState<"reload" | "overwrite" | null>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="conflict-title"
      aria-describedby="conflict-description"
      onCancel={onContinue}
    >
      <section>
        <h2 id="conflict-title">
          ほかの端末で
          <br />
          読書記録が更新されました
        </h2>
        <p id="conflict-description">
          入力中の内容は残っています。保存された記録と見比べてください。
        </p>
        <h3>最新の記録</h3>
        <RecordPreview record={current} />
        <h3>入力中の記録</h3>
        <RecordPreview record={draft} />
      </section>
      <footer>
        {confirm ? (
          <>
            <p role="alert">
              {confirm === "reload"
                ? "入力中の内容を破棄して、表示した最新の記録を読み込みますか？"
                : "ほかの端末の記録を、入力中の内容で上書きしますか？"}
            </p>
            <button type="button" onClick={() => setConfirm(null)}>
              比較に戻る
            </button>
            <button
              type="button"
              onClick={confirm === "reload" ? onReload : onOverwrite}
            >
              {confirm === "reload" ? "破棄して読み込む" : "上書きして保存"}
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={onContinue}>
              編集を続ける
            </button>
            <button type="button" onClick={() => setConfirm("reload")}>
              最新の記録を読み込む
            </button>
            <button type="button" onClick={() => setConfirm("overwrite")}>
              入力中の内容で上書きする
            </button>
          </>
        )}
      </footer>
    </dialog>
  );
}
