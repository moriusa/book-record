import { CatCollar, Head, Tail } from "@/components/ui/BookshopCat";
import styles from "./index.module.css";

export function IndexCat() {
  return (
    <svg
      className={styles.cat}
      viewBox="0 0 258 124"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        fill="#ffd98c"
        d="M16 26q1 8 7 9-6 1-7 9-1-8-7-9 6-1 7-9M138 6l2 7 6 2-6 2-2 7-2-7-6-2 6-2Z"
      />
      <path
        fill="none"
        stroke="#ebbc69"
        strokeWidth="1.6"
        strokeDasharray="1 5"
        d="M4 54Q24 44 32 62"
      />
      <path
        className={styles.star}
        fill="#ffdc91"
        d="M33 63l4 9 10 1-8 7 2 10-8-5-9 5 2-10-8-7 11-1Z"
      />
      <Tail d="M182 82C226 94 216 50 226 38S253 36 244 50" />
      <path
        fill="#102829"
        stroke="#efd39b"
        strokeWidth="1.65"
        d="M82 90Q77 62 99 50C119 57 132 36 161 36Q197 36 199 69Q199 89 184 90Z"
      />
      <path
        fill="none"
        stroke="#dec793"
        strokeWidth="1.4"
        d="M170 59Q145 55 141 85"
      />
      <path fill="#f5e6bf" d="M78 72L111 61 103 87 100 83 96 89H80Z" />
      <path
        fill="#102829"
        stroke="#e5c388"
        strokeWidth="1.5"
        d="M97 78Q79 74 65 82L67 94Q86 92 106 90"
      />
      <path
        fill="#f5e6bf"
        stroke="#bc915f"
        d="M76 80Q58 78 57 90C57 96 62 97 78 95Q80 87 76 80Z"
      />
      <path fill="none" stroke="#bc915f" d="M63 96q-1-5 2-7m5 7q-1-5 2-7" />
      <CatCollar
        band="M76 71Q101 67 104 46L115 50Q112 75 79 82Z"
        x={90}
        y={83}
      />
      <g transform="translate(78 53) rotate(-17) translate(-493 -282)">
        <Head collar={false} />
      </g>
      <path
        fill="#102829"
        stroke="#e6ce9b"
        strokeWidth="1.6"
        d="M131 72Q129 79 128 105C128 120 106 120 106 105Q106 82 113 74"
      />
      <path
        fill="#f5e6bf"
        d="M128 101V105C128 120 106 120 106 105V100Q117 97 128 101Z"
      />
      <path stroke="#b59866" fill="none" d="M113 115v-6m7 7v-6" />
    </svg>
  );
}

export function ExchangeMark() {
  return (
    <svg
      width="26"
      height="24"
      viewBox="0 0 30 26"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M14 6H25l-4-4m4 4-4 4M16 20H5l4 4m-4-4 4-4" />
      <path
        fill="var(--cream)"
        d="M5 3h5v11H5q-2 0-2-2V5q0-2 2-2ZM20 12h7v11h-7q-2 0-2-2v-7q0-2 2-2Z"
      />
      <path stroke="#af6536" d="M5 11h4m11 9h6" />
    </svg>
  );
}
