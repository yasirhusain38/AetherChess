import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import { Shell } from "@/components/layout/Shell";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { siteGraphJsonLd } from "@/lib/seo";
import {
  FAVICON_PATH,
  HOME_DESCRIPTION,
  HOME_TITLE,
  LOGO_PATH,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false, // mono is secondary — don't block LCP
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | ${HOME_TITLE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  manifest: "/manifest.webmanifest",
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "games",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: FAVICON_PATH, sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    shortcut: FAVICON_PATH,
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | ${HOME_TITLE}`,
    description: HOME_DESCRIPTION,
    url: SITE_URL,
    locale: "en_US",
    images: [{ url: LOGO_PATH, width: 1440, height: 1440, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | ${HOME_TITLE}`,
    description: HOME_DESCRIPTION,
    images: [LOGO_PATH],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: SITE_NAME,
  },
  alternates: {
    canonical: SITE_URL,
  },
  verification: {
    google: "szAD4hj64wF5-gkzA87_V0kEpub64rghQzVQzslX_j8",
  },
};

/** WCAG 1.4.4 — allow pinch-to-zoom (Lighthouse requires max scale ≥ 5). */
export const viewport: Viewport = {
  themeColor: "#0d1117",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const graph = siteGraphJsonLd();
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="dns-prefetch" href="https://api.chess.com" />
        <link rel="dns-prefetch" href="https://lichess.org" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.highperformanceformat.com" />
        <link rel="preconnect" href={SITE_URL} />
      </head>
      <body className="min-h-full">
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var o=localStorage.getItem("aether.owner.v1")||"anon";var k="aether.settings.v1";var t=o&&o!=="anon"?localStorage.getItem(k+"::"+o):null;if(!t)t=localStorage.getItem(k);if(t){var s=JSON.parse(t);if(s.colorScheme==="light")document.documentElement.setAttribute("data-theme","light")}}catch(e){}`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
        />
        <GoogleAnalytics />
        <AppProviders>
          <Shell>{children}</Shell>
        </AppProviders>
      </body>
    </html>
  );
}
