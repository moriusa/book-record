import type { ReactNode } from "react";
import RequireLogin from "@/components/ui/RequireLogin";

export default function ManualBooksLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireLogin description="本を手動で登録したり、登録した本を閲覧したりするには、Googleアカウントでログインしてください。">
      {children}
    </RequireLogin>
  );
}
