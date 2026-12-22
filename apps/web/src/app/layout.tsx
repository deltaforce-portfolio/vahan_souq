import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/providers";
import { ConnectionStatus } from "@/components/layout/connection-status";
import { NavProgress } from "@/components/layout/nav-progress";
import { themeInitScript } from "@/components/layout/theme-toggle";
import { asset } from "@/lib/utils/asset";
import { INDEXABLE, SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteAsset, absoluteUrl, jsonLd } from "@/lib/config/site";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: { default: `Inspected Used Cars for Sale in India | ${SITE_NAME}`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // Demo/staging builds are never indexed; see src/lib/config/site.ts.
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
    <html lang="en-IN" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(SITE_JSON_LD) }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} flex min-h-screen flex-col antialiased`}>
        <Providers>
          <NavProgress />
          {/* Page chrome lives in the route groups: (site)/layout.tsx for the public site, dashboard/layout.tsx for the signed-in area. */}
          {children}
          <ConnectionStatus />
        </Providers>
      </body>
    </html>
  );
}
