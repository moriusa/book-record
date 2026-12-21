import type { Metadata } from "next";
import RequireLogin from "@/components/ui/RequireLogin";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function BookshelfLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <RequireLogin
      title="あなただけの本棚へ"
      description={
        <>
          気になる本も、読み終えた本も。
          <br />
          一冊ずつ並べて、感想を残せます。
        </>
      }
    >
      {children}
    </RequireLogin>
  );
}
