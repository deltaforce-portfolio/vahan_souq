import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BottomNav } from "@/components/bottom-nav";
import { CompareTray } from "@/components/compare-tray";
import { ConnectionStatus } from "@/components/connection-status";
import { NavProgress } from "@/components/nav-progress";
import { themeInitScript } from "@/components/theme-toggle";
import { asset } from "@/lib/asset";
import { INDEXABLE, SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteAsset, absoluteUrl, jsonLd } from "@/lib/site";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: { default: `Inspected Used Cars for Sale in India | ${SITE_NAME}`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // Demo/staging builds are never indexed; see src/lib/site.ts.
  robots: INDEXABLE ? { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } } : { index: false, follow: false },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", images: [{ url: absoluteAsset(asset("/cars/xuv700.jpg")), alt: "Used Mahindra XUV700 on Vahan Souq" }] },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { viewportFit: "cover" };

const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: absoluteUrl("/"),
      description: SITE_DESCRIPTION,
      areaServed: { "@type": "Country", name: "India" },
      // Add logo (≥112×112 px) and sameAs (Instagram, YouTube, LinkedIn, Facebook, X) once the brand profiles exist.
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: absoluteUrl("/"), inLanguage: "en-IN", publisher: { "@id": `${SITE_URL}/#organization` } },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(SITE_JSON_LD) }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} flex min-h-screen flex-col pb-24 antialiased md:pb-0`}>
        <Providers>
          <NavProgress />
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <CompareTray />
          <ConnectionStatus />
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
