import type { ReactNode } from "react";
import LegalContents from "./LegalContents";
import styles from "./legal.module.css";

export type LegalSection = {
  id: string;
  title: string;
  paragraphs: ReactNode[];
};

export default function LegalDocument({
  sections,
}: {
  sections: LegalSection[];
}) {
  return (
    <div className={styles.layout}>
      <LegalContents
        headings={sections.map(({ id, title }) => ({ id, title }))}
      />
      <div className={styles.body}>
        {sections.map(({ id, title, paragraphs }, index) => (
          <section key={id} aria-labelledby={id}>
            <h2 id={id} tabIndex={-1}>
              <span className={styles.tab}>
                {String(index + 1).padStart(2, "0")}
              </span>
              {title}
            </h2>
            {paragraphs.map((paragraph, paragraphIndex) => (
              <p key={paragraphIndex}>{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
