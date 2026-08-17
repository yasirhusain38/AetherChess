import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import { Shell } from "@/components/layout/Shell";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { organizationJsonLd, webSiteJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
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
    default: "Free Chess Analysis & AI Chess Coach | Aether",
    template: "%s | Aether",
  },
  description:
    "Unlimited free chess analysis, opponent scouting, Twin Bot practice, and an AI coach. Play free. Scout deeper.",
  applicationName: "Aether",
  manifest: "/manifest.webmanifest",
  authors: [{ name: "Aether" }],
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    shortcut: "/icons/icon-192.png",
  },
  openGraph: {
    type: "website",
    siteName: "Aether Chess",
    title: "Free Chess Analysis & AI Chess Coach | Aether",
    description:
      "Unlimited free chess tools with pro-level opponent scouting and Twin Bot training.",
    url: SITE_URL,
    images: [{ url: "/brand/aether-logo.jpeg", width: 1440, height: 1440, alt: "Aether Chess" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Chess Analysis & AI Chess Coach | Aether",
    description:
      "Unlimited free chess tools with pro-level opponent scouting and Twin Bot training.",
    images: ["/brand/aether-logo.jpeg"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Aether",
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
  const org = organizationJsonLd();
  const site = webSiteJsonLd();
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="dns-prefetch" href="https://api.chess.com" />
        <link rel="dns-prefetch" href="https://lichess.org" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(site) }}
        />
        <GoogleAnalytics />
        <AppProviders>
          <Shell>{children}</Shell>
        </AppProviders>
      </body>
    </html>
  );
}
