"use client";

import { useState, type ReactNode } from "react";
import { RiShareLine } from "react-icons/ri";

export default function ShareResult({
  resultName,
  children,
}: {
  resultName: string;
  children: ReactNode;
}) {
  const [feedback, setFeedback] = useState("");
  const [manualUrl, setManualUrl] = useState("");

  async function share() {
    setFeedback("");
    setManualUrl("");
    const url = new URL(
      window.location.pathname,
      window.location.origin,
    ).toString();

    if (navigator.share) {
      try {
        await navigator.share({
          title: "つみほんの読書タイプ診断",
          text: `私の読書タイプは「${resultName}」でした。`,
          url,
        });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setFeedback("結果のリンクをコピーしました。");
    } catch {
      setManualUrl(url);
      setFeedback("下のリンクを選択してコピーできます。");
    }
  }

  return (
    <div className="min-w-0 sm:flex-1">
      <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
        <button
          type="button"
          onClick={share}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#344941] px-4 text-sm font-medium text-white hover:bg-[#263b33]"
        >
          <RiShareLine aria-hidden="true" />
          結果を共有
        </button>
        {children}
      </div>
      <p
        role="status"
        className={
          feedback ? "mt-2 text-right text-sm text-[#526158]" : "sr-only"
        }
      >
        {feedback}
      </p>
      {manualUrl && (
        <input
          aria-label="結果のリンク"
          readOnly
          value={manualUrl}
          onFocus={(event) => event.currentTarget.select()}
          className="mt-2 w-full rounded-md border border-[#dedacf] bg-white px-3 py-2 text-sm"
        />
      )}
    </div>
  );
}
