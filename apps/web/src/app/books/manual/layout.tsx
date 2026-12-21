import type { Metadata } from "next";
import type { ReactNode } from "react";
import RequireLogin from "@/components/ui/RequireLogin";

export const metadata: Metadata = {
  title: "本を手動で登録",
  robots: { index: false, follow: false },
};

export default function ManualBooksLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireLogin
      title="手入力で本棚に一冊"
      description={
        <>
          検索で見つからなかった本も、
          <br />
          書名を入力して本棚に並べられます。
        </>
      }
    >
      {children}
    </RequireLogin>
  );
}
