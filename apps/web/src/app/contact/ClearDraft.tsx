import { useId, useRef } from "react";
import { RiEraserLine } from "react-icons/ri";
import MastIcon from "@/components/layout/MastIcon";
import {
  FrontBib,
  FrontCollar,
  FrontPortrait,
  Tail,
} from "@/components/ui/BookshopCat";
import { PostageArt } from "./PostageArt";
import type { Stamp } from "./contactFields";
import formStyles from "./contact.module.css";
import styles from "./clearDraft.module.css";

function DraftIllustration({ stamp }: { stamp?: Stamp }) {
  return (
    <svg
      className={styles.art}
      viewBox="0 0 360 166"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        fill="#18384d"
        stroke="#d6ab6b"
        strokeWidth="1.6"
        d="M51 149V117Q51 16 155 16h53q99 0 99 101v32Z"
      />
      <path fill="#38665e" d="M53 115q43-55 105 3l55 3q53-51 92-11v39H53Z" />
      <g fill="#ffdc90">
        <path d="M92 53a15 15 0 1 0 18 19Q90 71 92 53ZM31 44l4 9-4 9-4-9ZM321 65q1 10 8 12-7 2-8 12-1-10-8-12 7-2 8-12Z" />
        <circle cx="118" cy="37" r="2.3" />
        <circle cx="273" cy="58" r="2.2" />
        <circle cx="297" cy="29" r="2.5" />
      </g>
      <g className={styles.question}>
        <path
          fill="#ffefc9"
          stroke="#d4a762"
          strokeWidth="1.6"
          d="M217 55a22 20 0 1 1 10 7l-16 6Z"
        />
        <path
          fill="none"
          stroke="#934429"
          strokeWidth="3.5"
          d="M226 39c0-9 13-9 13-1 0 5-7 5-7 10"
        />
        <circle cx="232" cy="54" r="2" fill="#934429" />
      </g>

      <Tail d="M91 136C30 159 7 85 31 81q12-2 8 11" />
      <path
        fill="#102829"
        stroke="#e6cf9f"
        strokeWidth="2"
        d="M80 149C51 127 80 83 118 99Q127 103 136 99L141 86H179L184 112Q200 119 206 149Z"
      />
      <g transform="translate(157 34) scale(1.18)">
        <FrontBib />
        <FrontCollar />
      </g>
      <path
        fill="#102829"
        stroke="#ceb47f"
        strokeWidth="1.5"
        d="M101 120q12 2 15 22m20-17 2 18"
      />
      <path fill="#f5e6bf" stroke="#c6a36e" d="M111 149q0-14 15-14t15 14Z" />
      <path stroke="#b99761" strokeWidth="1.5" d="M121 149v-5m9 5v-5" />

      <rect
        x="192"
        y="76"
        width="106"
        height="73"
        rx="2"
        fill="#ffefca"
        stroke="#d6a35f"
        strokeWidth="2"
      />
      {stamp ? (
        <g transform="translate(254 85)">
          <path
            d="M-2-2h39v28H-2Z"
            fill="#e7c591"
            stroke="#fffdf6"
            strokeDasharray="2 2"
            strokeWidth="2"
          />
          <PostageArt kind={stamp} width={35} />
        </g>
      ) : (
        <rect
          x="252"
          y="83"
          width="39"
          height="28"
          fill="none"
          stroke="#bc9359"
          strokeDasharray="3 3"
        />
      )}
      <path stroke="#b48651" strokeWidth="2" d="M221 122h52m-52 10h38" />
      <path
        fill="#102829"
        stroke="#e6cf9f"
        strokeWidth="1.6"
        d="M181 109q21 6 21 22l-15 7-15-10"
      />
      <path
        fill="#f5e6bf"
        stroke="#bd9358"
        d="M184 136q5-13 17-10c16 4 8 21-6 17Z"
      />
      <path stroke="#bd9358" strokeWidth="1.4" d="M208 132l-6-1m6 7-6-1" />
      <g transform="translate(157 34) scale(1.18)">
        <g className={styles.head}>
          <FrontPortrait />
        </g>
      </g>

      <g transform="translate(279 129)" stroke="#bc8853" strokeWidth="1.5">
        <rect width="50" height="20" rx="4" fill="#fff4d6" />
        <path fill="#ac5138" d="M12 0h26v20H12Z" />
        <path
          fill="#ffe6a5"
          stroke="none"
          d="M25 3q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7Z"
        />
      </g>
      <path stroke="#edc47d" strokeWidth="2" d="M14 150h332" />
      <path stroke="#ca9e62" d="M36 156h288" />
    </svg>
  );
}

export default function ClearDraft({
  disabled,
  stamp,
}: {
  disabled: boolean;
  stamp?: Stamp;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  return (
    <>
      <button
        type="button"
        className={formStyles.clear}
        disabled={disabled}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <RiEraserLine aria-hidden="true" />
        入力をクリア
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby={title}
        aria-describedby={`${title}-note`}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div>
          <div className={styles.scene}>
            <DraftIllustration stamp={stamp} />
          </div>
          <div className={styles.sheet}>
            <h2 id={title}>入力内容を消しますか？</h2>
            <p id={`${title}-note`}>
              {stamp && (
                <>
                  切手の選択も解除されます。
                  <br />
                </>
              )}
              消した内容は元に戻せません。
            </p>
            <div className={styles.buttons}>
              <button type="button" onClick={() => dialog.current?.close()}>
                <MastIcon item="/blog" />
                書き続ける
              </button>
              <button type="reset" onClick={() => dialog.current?.close()}>
                <RiEraserLine aria-hidden="true" />
                すべて消す
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
