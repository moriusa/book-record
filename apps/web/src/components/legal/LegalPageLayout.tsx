import type { ReactNode } from "react";
import MastIcon from "@/components/layout/MastIcon";
import LegalCover from "./LegalCover";
import LegalEndpaper from "./LegalEndpaper";
import styles from "./legal.module.css";

type Props = {
  kind: "terms" | "privacy";
  updatedAt: string;
  title: ReactNode;
  description: ReactNode;
  children: ReactNode;
};

export default function LegalPageLayout({
  kind,
  updatedAt,
  title,
  description,
  children,
}: Props) {
  const [year, month, day] = updatedAt.split("-");
  const privacy = kind === "privacy";

  return (
    <article className={styles.page} data-volume={kind}>
      <header className={styles.cover}>
        <div className={styles.title}>
          <div className={styles.ornament}>
            <MastIcon item={privacy ? "/privacy" : "/terms"} />
          </div>
          <h1>{title}</h1>
          <p>
            最終更新日{" "}
            <time dateTime={updatedAt}>
              {year}年{Number(month)}月{Number(day)}日
            </time>
          </p>
        </div>
        <LegalCover privacy={privacy} />
        <p className={styles.intro}>{description}</p>
      </header>
      {children}
      <LegalEndpaper partner={privacy ? "terms" : "privacy"} />
    </article>
  );
}
