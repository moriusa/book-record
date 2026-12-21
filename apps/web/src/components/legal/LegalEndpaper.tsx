import Link from "next/link";
import { RiArrowRightLine } from "react-icons/ri";
import styles from "./legal.module.css";

const destinations = {
  terms: ["利用規約", "サービスの利用条件を読む"],
  privacy: ["プライバシーポリシー", "個人情報の取り扱いを読む"],
  contact: ["お問い合わせ", "ご質問やご要望を送る"],
};

type Volume = "terms" | "privacy";

function PocketBook({ volume }: { volume: Volume }) {
  return (
    <g
      transform="translate(3.5 6) scale(.93)"
      stroke="#f1c77d"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path fill="#a34b30" d="M29 36q0-6 6-6h35v56H35q-6 0-6-6Z" />
      <path fill="#fff1cb" d="M69 78v7H35a3.5 3.5 0 0 1 0-7Z" />
      <path stroke="#be8145" d="M40 81.5h29" />
      <path fill="currentColor" d="M29 36q0-6 6-6h37v48H35q-4 0-6 3Z" />
      <path fill="none" d="M37 30v48M29 39h8m-8 31h8M41 35h26v38H41Z" />
      {volume === "privacy" ? (
        <>
          <path fill="none" strokeWidth="3" d="M49 52v-4a5 5 0 0 1 10 0v4" />
          <rect x="46" y="51" width="16" height="13" rx="2" fill="#ffe098" />
          <path
            fill="currentColor"
            stroke="none"
            d="M53 58a2.2 2.2 0 1 1 2 0l1 4h-4Z"
          />
        </>
      ) : (
        <>
          <path fill="#ffdf96" d="M49 60q-3-10 12-19l-1 9-5 3 4-1q-3 8-10 8Z" />
          <path d="M46 67q4-11 12-21" stroke="#bd7434" fill="none" />
          <path d="M50 66h11" />
        </>
      )}
    </g>
  );
}

function Letter() {
  return (
    <g transform="rotate(-10 53 59)" strokeLinejoin="round">
      <path stroke="#ffda88" strokeWidth="1.6" d="M12 49h13m-9 7h9m-16 7h16" />
      <g stroke="#b5723d" strokeWidth="1.5">
        <rect x="29" y="39" width="52" height="38" fill="#f1d096" />
        <path fill="#fff1c9" d="m29 77 26-22 26 22Z" />
        <path fill="#fff6de" d="m29 39 26 23 26-23Z" />
      </g>
      <circle cx="55" cy="60" r="9" fill="#a63f27" stroke="#f0bd70" />
      <path fill="#ffdf95" d="M55 54q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6" />
    </g>
  );
}

function Vignette({ item }: { item: keyof typeof destinations }) {
  return (
    <svg aria-hidden="true" className={styles.vignette} viewBox="0 0 100 100">
      <path fill="currentColor" d="M6 90V49a44 44 0 0 1 88 0v41Z" />
      <path fill="#517364" d="M6 66q22-6 44 11 21-17 44-15v28H6Z" />
      <path fill="#112e36" d="m6 77 11-6 35 13 29-14 13 7v13H6Z" />
      <path
        fill="none"
        stroke="#c28f4f"
        strokeWidth="1.6"
        d="M3 90V49a47 47 0 0 1 94 0v41M0 91h100m-91 4h82"
      />
      <g fill="#ffda88">
        <path d="M35 14a8 8 0 1 0 7 10q-10 1-7-10M65 12q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7M17 37l3 5-3 5-3-5Z" />
        <circle cx="51" cy="17" r="1.7" />
        <circle cx="86" cy="45" r="1.5" />
      </g>
      <g className={styles.keepsake}>
        {item === "contact" ? <Letter /> : <PocketBook volume={item} />}
      </g>
    </svg>
  );
}

export default function LegalEndpaper({ partner }: { partner: Volume }) {
  return (
    <footer className={styles.related}>
      {([partner, "contact"] as const).map((item) => {
        const [title, hint] = destinations[item];
        return (
          <Link
            key={item}
            href={`/${item}`}
            data-item={item}
            aria-describedby={`${item}-hint`}
            aria-label={title}
          >
            <Vignette item={item} />
            <span>
              {title}
              <small id={`${item}-hint`}>{hint}</small>
            </span>
            <RiArrowRightLine className={styles.turn} aria-hidden="true" />
          </Link>
        );
      })}
    </footer>
  );
}
