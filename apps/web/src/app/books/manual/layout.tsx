import type { ReactNode } from "react";
import RequireLogin from "@/components/ui/RequireLogin";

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
