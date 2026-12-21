import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "本を探す",
  robots: {
    index: false,
    follow: true,
  },
};

export default function SearchLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
