import { publicPageMetadata } from "@/lib/publicPageMetadata";
import Link from "next/link";
import { RiArrowRightLine } from "react-icons/ri";
import MastIcon from "@/components/layout/MastIcon";
import ContactPanel from "./ContactPanel";
import LetterCat from "./LetterCat";
import styles from "./contact.module.css";

export const metadata = publicPageMetadata({
  title: "お問い合わせ",
  description: "つみほんへのお問い合わせ窓口です。",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <ContactPanel>
      <div className={styles.desk}>
        <header className={styles.cover}>
          <div className={styles.title}>
            <span className={styles.ornament}>
              <MastIcon item="/contact" />
            </span>
            <h1>お問い合わせ</h1>
          </div>
          <LetterCat />
          <p>
            ご質問も、ご要望も、
            <br />
            どうぞお気軽に。
          </p>
        </header>
        <Link href="/faq" className={styles.faq}>
          <MastIcon item="/faq" />
          よくある質問を見る
          <RiArrowRightLine aria-hidden="true" />
        </Link>
      </div>
    </ContactPanel>
  );
}
