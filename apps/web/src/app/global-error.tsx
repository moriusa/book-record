"use client";

import { PageError } from "@/components/ui/Recovery";
import styles from "@/components/ui/Recovery.module.css";

export default function GlobalError() {
  return (
    <html lang="ja">
      <head>
        <title>ページを開けませんでした｜つみほん</title>
      </head>
      <body className={styles.standalone}>
        <main>
          <PageError />
        </main>
      </body>
    </html>
  );
}
