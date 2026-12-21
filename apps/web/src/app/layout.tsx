import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AmplifyProvider from "@/components/providers/AmplifyProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { QueryProvider } from "@/components/providers/QueryProvider";

const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
);

const siteTitle = "つみほん｜あなただけの本棚";
const siteDescription =
  "読みたい本も、読んだ本も、ひとつの本棚に。SNS機能なし・本棚非公開の無料読書記録・積読管理アプリです。";
const googleAnalyticsMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "つみほん",
  url: siteUrl.toString(),
  description: siteDescription,
  inLanguage: "ja",
};

export const metadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: "つみほん",
  title: {
    default: siteTitle,
    template: "%s｜つみほん",
  },
  description: siteDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ja_JP",
    siteName: "つみほん",
    title: siteTitle,
    description: siteDescription,
    url: "/",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "つみほん - 読みたい本も、読んだ本も、ひとつの本棚に。",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body
        id="page-top"
        className="flex min-h-dvh flex-col bg-paper text-stone-900"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteStructuredData).replace(
              /</g,
              "\\u003c",
            ),
          }}
        />
        <AmplifyProvider />
        <AuthProvider>
          <QueryProvider>
            <Header />
            <main className="site-page flex-1 bg-paper">
              <div className="p-3">{children}</div>
            </main>
            <Footer />
          </QueryProvider>
        </AuthProvider>
        {googleAnalyticsMeasurementId && (
          <GoogleAnalytics gaId={googleAnalyticsMeasurementId} />
        )}
      </body>
    </html>
  );
}
