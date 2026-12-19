"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { RiDeleteBinLine, RiEditLine } from "react-icons/ri";

type Props = {
  bookId: string;
  hasReview: boolean;
  onDelete: () => void;
  isDeleting: boolean;
  hasError: boolean;
};

export default function BookReadingRecordActions({
  bookId,
  hasReview,
  onDelete,
  isDeleting,
  hasError,
}: Props) {
  const [isConfirming, setIsConfirming] = useState(false);
  const confirmationId = useId();
  const deleteButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <div>
      <div className="journal-buttons">
        <Link href={`/bookshelf/edit/${bookId}`} className="book-primary">
          <RiEditLine className="shrink-0 text-sm" aria-hidden="true" />
          {hasReview ? "記録を編集" : "記録を書く"}
        </Link>
        <button
          ref={deleteButtonRef}
          type="button"
          onClick={() => setIsConfirming((current) => !current)}
          disabled={isDeleting}
          aria-label="本棚から削除"
          aria-expanded={isConfirming}
          aria-controls={confirmationId}
          className="journal-remove"
        >
          <RiDeleteBinLine aria-hidden="true" />
          削除
        </button>
      </div>
      <div
        id={confirmationId}
        hidden={!isConfirming}
        className="mt-3 rounded-sm border border-[#a56b62]/25 bg-[#fbf5f2] p-4"
      >
        <p className="text-sm leading-6 text-[#73534d]">
          本棚から削除しますか？読書ステータス・評価・メモも削除されます。
        </p>
        {hasError && (
          <p role="alert" className="mt-3 text-sm text-[#a04438]">
            削除に失敗しました。時間をおいてもう一度お試しください。
          </p>
        )}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onDelete}
            disabled={isDeleting}
            className="min-h-11 rounded-sm bg-[#9b554a] px-2 text-sm font-medium text-white transition-colors hover:bg-[#82473e] disabled:opacity-60"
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
            className="min-h-11 rounded-sm border border-[#293630]/12 bg-white px-2 text-sm text-[#526158] transition-colors hover:border-[#60736a] disabled:opacity-60"
          >
            キャンセル
          </button>
        </div>
      </div>
    </div>
  );
}
