"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { RiShareLine, RiLink, RiQuillPenLine } from "react-icons/ri";

const subscribe = () => () => {};
const supportsShare = () => typeof navigator.share === "function";

export default function ShareResult({
  resultName,
  children,
}: {
  resultName: string;
  children: ReactNode;
}) {
  const native = useSyncExternalStore(subscribe, supportsShare, () => false);
  const [feedback, setFeedback] = useState("");
  const [manualText, setManualText] = useState("");

  async function share(linkOnly: boolean) {
    setFeedback("");
    setManualText("");
    const url = new URL(
      window.location.pathname,
      window.location.origin,
    ).toString();
    const text = `私の読書タイプは「${resultName}」でした。\n#つみほん #読書タイプ診断`;

    if (native && !linkOnly) {
      try {
        await navigator.share({ title: "つみほんの読書タイプ診断", text, url });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        setFeedback(
          "共有できませんでした。「リンクをコピー」をお試しください。",
        );
      }
      return;
    }

    const value = linkOnly ? url : `${text}\n${url}`;
    try {
      await navigator.clipboard.writeText(value);
      setFeedback(
        linkOnly
          ? "結果のリンクをコピーしました。"
          : "投稿文と結果のリンクをコピーしました。",
      );
    } catch {
      setManualText(value);
      setFeedback("下の欄を選択してコピーできます。");
    }
  }

  return (
    <div className="quiz-share">
      <div className="quiz-actions">
        <button
          type="button"
          onClick={() => share(false)}
          className="quiz-primary"
        >
          {native ? (
            <RiShareLine aria-hidden="true" />
          ) : (
            <RiQuillPenLine aria-hidden="true" />
          )}
          {native ? "結果を共有" : "投稿文をコピー"}
        </button>
        <button type="button" onClick={() => share(true)} className="quiz-link">
          <RiLink aria-hidden="true" />
          リンクをコピー
        </button>
      </div>
      <p role="status" className="quiz-share-note">
        {feedback || "リンク先には診断結果だけが表示されます。"}
      </p>
      {manualText && (
        <textarea
          aria-label="コピー用の診断結果"
          rows={manualText.includes("\n") ? 5 : 2}
          readOnly
          value={manualText}
          onFocus={(event) => event.currentTarget.select()}
          className="mt-2 w-full rounded-sm border border-[#b8ad98] bg-white p-2 text-base"
        />
      )}
      {children}
    </div>
  );
}
