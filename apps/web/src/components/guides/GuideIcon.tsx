import {
  RiBarcodeLine,
  RiEditLine,
  RiSearchLine,
  RiFileEditLine,
  RiHeartLine,
  RiAwardLine,
} from "react-icons/ri";
import type { Guide } from "@/data/guides";
import styles from "./guide.module.css";

const bindings = {
  search: [RiSearchLine, "#145549"],
  edit: [RiEditLine, "#783b51"],
  barcode: [RiBarcodeLine, "#294967"],
  bookTen: [RiAwardLine, "#91432d"],
  manual: [RiFileEditLine, "#815031"],
  list: [RiHeartLine, "#345a6a"],
} as const;

export default function GuideIcon({ icon }: { icon: Guide["icon"] }) {
  const [Icon, color] = bindings[icon];
  return (
    <span
      aria-hidden="true"
      className={styles.volume}
      style={{ backgroundColor: color }}
    >
      <svg viewBox="0 0 70 90" fill="currentColor">
        <path fill="#110e0b" opacity=".24" d="M0 0h7v90H0Z" />
        <path
          stroke="currentColor"
          strokeWidth="1"
          fill="none"
          d="M8 0v90M13 5h52v76H13ZM1 11h5M1 15h5M1 73h5M1 77h5"
        />
        <path d="M39 11q1 6 5 7-4 1-5 7-1-6-5-7 4-1 5-7ZM22 68h12v1H22Zm22 0h12v1H44Zm-5-4 3 4-3 5-3-5Z" />
      </svg>
      <Icon />
    </span>
  );
}
