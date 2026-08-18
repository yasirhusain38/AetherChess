import type { Metadata } from "next";
import {
  DEFAULT_OG,
  FAVICON_PATH,
  HOME_DESCRIPTION,
  HOME_TITLE,
  LOGO_PATH,
  LOGO_URL,
  SITE_ALTERNATE_NAME,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;
const LOGO_ID = `${SITE_URL}/#logo`;
const PAGE_ID = `${SITE_URL}/#webpage`;

/** Strip trailing brand so root title template does not double. */
function bareTitle(title: string) {
  return title
    .replace(/\s*\|\s*Aether(\s*Chess)?\s*$/i, "")
    .replace(/\s*—\s*Aether(\s*Chess)?\s*$/i, "")
    .trim();
}

function absoluteAsset(pathOrUrl: string) {
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
}

export function pageMeta(opts: {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  image?: string;
  noIndex?: boolean;
}): Metadata {
  const path = opts.path ?? "";
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  const title = bareTitle(opts.title);
  const image = absoluteAsset(opts.image ?? DEFAULT_OG);
  const isHome = path === "/" || path === "";
  const branded = isHome ? `${SITE_NAME} | ${title}` : `${title} | ${SITE_NAME}`;
  const description =
    opts.description.length > 155
      ? `${opts.description.slice(0, 152).trim()}…`
      : opts.description;

  return {
    title: isHome ? { absolute: branded } : title,
    description,
    keywords: opts.keywords,
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    alternates: { canonical: url },
    openGraph: {
      title: branded,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images: [{ url: image, width: 1440, height: 1440, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: branded,
      description,
      images: [image],
    },
    ...(opts.noIndex
      ? { robots: { index: false, follow: false } }
      : { robots: { index: true, follow: true } }),
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };
}

export function logoJsonLd() {
  return {
    "@type": "ImageObject",
    "@id": LOGO_ID,
    url: LOGO_URL,
    contentUrl: LOGO_URL,
    width: 1440,
    height: 1440,
    caption: SITE_NAME,
    encodingFormat: "image/jpeg",
  };
}

export function organizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_NAME,
    alternateName: SITE_ALTERNATE_NAME,
    url: SITE_URL,
    logo: logoJsonLd(),
    image: { "@id": LOGO_ID },
    description:
      "Free chess game review, training, opponent scouting, and live play.",
  };
}

export function webSiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    name: SITE_NAME,
    alternateName: [SITE_ALTERNATE_NAME, "Aether"],
    url: `${SITE_URL}/`,
    inLanguage: "en",
    publisher: { "@id": ORG_ID },
    description: HOME_DESCRIPTION,
  };
}

export function webPageJsonLd(opts?: {
  name?: string;
  description?: string;
  path?: string;
}) {
  const path = opts?.path ?? "/";
  const url = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  return {
    "@type": "WebPage",
    "@id": path === "/" ? PAGE_ID : `${url}#webpage`,
    url,
    name: opts?.name ?? `${SITE_NAME} | ${HOME_TITLE}`,
    description: opts?.description ?? HOME_DESCRIPTION,
    isPartOf: { "@id": SITE_ID },
    about: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
    primaryImageOfPage: { "@id": LOGO_ID },
  };
}

/** Single @graph so Organization + WebSite are not duplicated as two roots. */
export function siteGraphJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [organizationJsonLd(), webSiteJsonLd()],
  };
}

export function homeGraphJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [webPageJsonLd(), faqJsonLd(faqs)],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}${it.path}`,
    })),
  };
}

export function personJsonLd(opts: { name: string; path: string; description: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: opts.name,
    url: `${SITE_URL}${opts.path}`,
    description: opts.description,
  };
}

export function articleJsonLd(opts: {
  title: string;
  description: string;
  path: string;
  date: string;
  author?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: opts.title,
    description: opts.description,
    url: `${SITE_URL}${opts.path}`,
    datePublished: opts.date,
    dateModified: opts.date,
    image: LOGO_URL,
    author: {
      "@type": "Organization",
      name: opts.author || SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: logoJsonLd(),
    },
  };
}

export { FAVICON_PATH, LOGO_PATH, LOGO_URL };
