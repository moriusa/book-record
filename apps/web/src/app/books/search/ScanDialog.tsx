import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { RiCloseLine } from "react-icons/ri";
import "./scanner.css";

export const SCAN_LIMIT = 30;

type Props = {
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
  busy?: boolean;
};

export function ScanDialog({
  title,
  closeLabel,
  onClose,
  children,
  busy,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      className="scan-dialog"
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <header className="scan-heading">
        <svg aria-hidden="true" viewBox="0 0 36 36" fill="currentColor">
          <path d="M17 5A13 13 0 1 0 29 25 16 16 0 0 1 17 5ZM26 3Q27 10 32 11 27 12 26 19 25 12 20 11 25 10 26 3" />
        </svg>
        <h2 id={titleId}>{title}</h2>
        <button
          type="button"
          aria-label={closeLabel}
          disabled={busy}
          onClick={onClose}
        >
          <RiCloseLine aria-hidden="true" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
