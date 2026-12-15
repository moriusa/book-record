import type { ReactNode } from "react";
import RequireLogin from "@/components/ui/RequireLogin";

export default function RegisterBookLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireLogin description="この本を本棚に追加するには、Googleアカウントでログインしてください。">
      {children}
    </RequireLogin>
  );
}
