"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { RiEditLine } from "react-icons/ri";

type Props = {
  bookId: string;
  onDelete: () => void;
  isDeleting: boolean;
  hasError: boolean;
};

const actionClassName =
  "flex min-h-11 min-w-0 items-center justify-center rounded-md border px-2 py-2 text-xs font-medium transition-colors";

export default function BookReadingRecordActions({
  bookId,
  onDelete,
  isDeleting,
  hasError,
}: Props) {
  const [isConfirming, setIsConfirming] = useState(false);
  const confirmationId = useId();
  const deleteButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="mt-3">
      <div className="grid grid-cols-2 gap-2">
        <Link
          href={`/bookshelf/edit/${bookId}`}
          aria-label="記録を編集"
          className={`${actionClassName} gap-1.5 border-[#344941]/15 text-[#344941] hover:bg-[#eeece5]`}
        >
          <RiEditLine className="shrink-0 text-sm" aria-hidden="true" />
          編集
        </Link>
        <button
          ref={deleteButtonRef}
          type="button"
          onClick={() => setIsConfirming((current) => !current)}
          disabled={isDeleting}
          aria-label="本棚から削除"
          aria-expanded={isConfirming}
          aria-controls={confirmationId}
          className={`${actionClassName} border-[#344941]/15 text-[#8a5148] hover:bg-[#f7ece8] disabled:opacity-60 ${isConfirming ? "bg-[#f7ece8]" : ""}`}
        >
          削除
        </button>
      </div>
      <div
        id={confirmationId}
        hidden={!isConfirming}
        className="mt-3 rounded-lg border border-[#a56b62]/25 bg-[#fbf5f2] p-4"
      >
        <p className="text-xs leading-6 text-[#73534d]">
          本棚から削除しますか？読書ステータス・評価・メモも削除されます。
        </p>
        {hasError && (
          <p role="alert" className="mt-3 text-xs text-[#a04438]">
            削除に失敗しました。時間をおいてもう一度お試しください。
          </p>
        )}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onDelete}
            disabled={isDeleting}
            className="min-h-11 rounded-lg bg-[#9b554a] px-2 text-xs font-medium text-white transition-colors hover:bg-[#82473e] disabled:opacity-60"
          >
            {isDeleting ? "削除中…" : "削除する"}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsConfirming(false);
              deleteButtonRef.current?.focus();
            }}
            disabled={isDeleting}
            className="min-h-11 rounded-lg border border-[#293630]/12 bg-white px-2 text-xs text-[#526158] transition-colors hover:border-[#60736a] disabled:opacity-60"
          >
            キャンセル
          </button>
        </div>
      </div>
    </div>
  );
}
