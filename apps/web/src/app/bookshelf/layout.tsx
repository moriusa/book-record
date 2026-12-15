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
    <RequireLogin description="本棚やリスト、読書記録を使うには、Googleアカウントでログインしてください。">
      {children}
    </RequireLogin>
  );
}
