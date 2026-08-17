/**
 * Canonical public origin for SEO, sitemap, and share links.
 * Prefer NEXT_PUBLIC_SITE_URL in env (e.g. https://aether-chess.vercel.app or custom domain).
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.AUTH_URL ||
  "https://www.aetherchess.com"
).replace(/\/$/, "");

export const SITE_NAME = "Aether Chess";
export const DEFAULT_OG = "/brand/aether-logo.jpeg";
