import type { ReactNode } from "react";
import RequireLogin from "@/components/ui/RequireLogin";

export default function RegisterBookLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireLogin
      title="この一冊を、本棚へ"
      description={
        <>
          読みたい気持ちも、読んだ感想も。
          <br />
          この本と一緒に記録しておけます。
        </>
      }
    >
      {children}
    </RequireLogin>
  );
}
