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
export const SITE_ALTERNATE_NAME = "AetherChess";
export const LOGO_PATH = "/brand/aether-logo.jpeg";
export const LOGO_URL = `${SITE_URL}${LOGO_PATH}`;
export const FAVICON_PATH = "/icons/icon-192.png";
export const FAVICON_URL = `${SITE_URL}${FAVICON_PATH}`;
export const DEFAULT_OG = LOGO_PATH;
export const HOME_TITLE = "Free Chess Game Analysis & Review";
export const HOME_DESCRIPTION =
  "Free Chess Game Analysis & Review. Instantly generate detailed reports from Chess.com, Lichess, or PGN — accuracy, opening ID, best and worst moves, and eval graph.";
