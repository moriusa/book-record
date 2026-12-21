import { FrontBib, FrontCollar, FrontPortrait, Tail } from "./BookshopCat";
import styles from "./BookRecordSummary.module.css";

function Pines() {
  return <path d="M0 0l10-23-5 3 9-22-4 2 8-25 8 25-4-2 9 22-5-3 10 23Z" />;
}

// Keep the middle clear for the jacket, including at the crown of the arch.
export function MoonWindow() {
  return (
    <svg
      className={styles.window}
      viewBox="0 0 280 360"
      aria-hidden="true"
      fill="currentColor"
    >
      <path fill="#0e2636" d="M12 347V137a128 128 0 0 1 256 0v210Z" />
      <path fill="#173b49" d="M12 133Q120 217 268 128v219H12Z" />
      <path fill="#2e5a60" d="m12 242 29-28 30 28 103-32 54 18 40-49v168H12Z" />
      <path
        fill="#91afa0"
        d="m12 242 29-28 11 10-8-3-5 7-2-3Zm218-16 38-47v14l-12 17 1-8Z"
      />
      <path fill="#1a4747" d="m12 225 47 45 160-6 49-43v126H12Z" />
      <path fill="#59857b" d="M12 286h256v61H12z" />
      <path
        stroke="#e8be75"
        opacity=".7"
        d="M16 293h31m-20 5h30m173-6h29m-39 7h26m4 6h13M11 309h28"
      />
      <g fill="#0b3030">
        <g transform="translate(6 288) scale(.68 .96)">
          <Pines />
        </g>
        <g transform="translate(23 287) scale(.52)">
          <Pines />
        </g>
        <g transform="translate(230 287) scale(.73 .92)">
          <Pines />
        </g>
        <g transform="translate(247 288) scale(.63 1.3)">
          <Pines />
        </g>
        <path d="M12 277l62 12H12Zm256 0-63 10h63Z" />
      </g>
      <g fill="#08272a">
        <path d="M12 347v-45q43 4 75 45ZM268 347v-42q-40 8-67 42Z" />
        <g transform="translate(12 330) scale(.86)">
          <Pines />
        </g>
        <g transform="translate(225 345) scale(.85)">
          <Pines />
        </g>
        <g transform="translate(247 331) scale(.6)">
          <Pines />
        </g>
      </g>
      <path d="M142 26a19 19 0 1 0 17 28 21 21 0 0 1-17-28Z" />
      <path d="M153 29q1 8 7 9-6 1-7 9-1-8-7-9 6-1 7-9Zm-49 19 3 5-3 6-3-6Zm74 7 3 5-3 6-3-6ZM37 135q1 8 6 9-5 2-6 9-1-7-6-9 5-1 6-9Zm207 13 3 6-3 6-3-6Z" />
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2.5"
        d="M44 99h.1M61 73h.1M89 54h.1M109 32h.1M94 65h.1M198 55h.1M225 81h.1M250 131h.1M24 168h.1M241 195h.1M44 190h.1"
      />
      <g fill="none" stroke="currentColor">
        <path opacity=".8" d="M73 28v27m134-27v27M38 60v46m204-46v46" />
        <path strokeWidth="2" d="M7 346V137a133 133 0 0 1 266 0v209" />
        <path opacity=".85" d="M13 346V137a127 127 0 0 1 254 0v209" />
      </g>
      <path d="M73 48q1 10 7 11-6 1-7 11-1-10-7-11 6-1 7-11Zm134 0q1 10 7 11-6 1-7 11-1-10-7-11 6-1 7-11ZM38 99l4 9-4 9-4-9Zm204 0 4 9-4 9-4-9Z" />
      <path d="M0 345h280v4H0ZM8 352h264v1H8Z" />
    </svg>
  );
}

function RestingPaw() {
  return (
    <g stroke="#b48350" strokeWidth="1.2">
      <path fill="#f5e6bf" d="M13 96c0-14 21-14 21 0q0 6-10 6t-11-6Z" />
      <path d="M20 101v-5m7 0v5" />
    </g>
  );
}

export function JournalKeeper() {
  return (
    <svg
      className={styles.keeper}
      viewBox="0 0 214 121"
      fill="#102829"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <Tail d="M142 96c41 0 18-57 44-57 15 0 17 17 7 22" />
      <g transform="translate(109 4)">
        <path
          stroke="#e6cf9f"
          strokeWidth="1.8"
          d="M-40 96Q-38 77-22 66l4-14h36l4 14q16 10 18 30Z"
        />
        <FrontBib />
        <FrontCollar />
        <g className={styles.head}>
          <FrontPortrait />
        </g>
      </g>
      <path
        fill="#b95034"
        stroke="#e0b472"
        d="M52 95h113l10 18h-58l-4 3h-8l-4-3H43Z"
      />
      <path
        fill="#f4dfad"
        d="M56 93q29-5 53 6 25-11 53-6l9 17q-38-5-62 2-24-7-62-2Z"
      />
      <path
        fill="#fff1ce"
        d="M58 91q29-3 51 8 22-11 51-8l6 15q-34-4-57 5-23-9-57-5Z"
      />
      <path
        fill="none"
        stroke="#b88c57"
        d="M109 99v12m-52-5q28-3 46 3m58-3q-28-3-46 3"
      />
      <g transform="translate(109 4)">
        <RestingPaw />
        <g transform="scale(-1 1)">
          <RestingPaw />
        </g>
      </g>
      <g fill="currentColor" transform="translate(-2 0)">
        <path d="M34 92Q35 42 4 30l2 17 10 11-9-5Q9 68 28 77L14 45Q29 66 31 92Z" />
        <path
          d="M23 111v-12l5-7v-6h12v6l5 7v12Z"
          fill="#345f57"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path d="M25 86h17v4H25Zm8 10 4 6-4 6-4-6Z" />
        <path
          className={styles.glimmer}
          d="M40 28q1 10 8 12-7 2-8 12-1-10-8-12 7-2 8-12ZM28 13l3 6-3 6-3-6Z"
        />
      </g>
    </svg>
  );
}
