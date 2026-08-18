import type { MetadataRoute } from "next";
import { allPosts } from "@/lib/blog/posts";
import { OPENING_ENTITIES } from "@/lib/seo/entities";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    "",
    "/play",
    "/play/live",
    "/play/daily",
    "/watch/live",
    "/scout",
    "/scout/twins",
    "/analyze",
    "/review",
    "/train",
    "/puzzles",
    "/learn",
    "/learn/endgames",
    "/learn/courses",
    "/news",
    "/intelligence",
    "/intelligence/engine",
    "/journey",
    "/community",
    "/live",
    "/database",
    "/train/retry",
    "/feed",
    "/messages",
    "/calendar",
    "/broadcast",
    "/ratings",
    "/tools/fen",
    "/tools/image",
    "/tools/video",
    "/tools/book",
    "/developers",
    "/pricing",
    "/coaches",
    "/academy",
    "/profile",
    "/games",
    "/arena",
    "/intelligence",
    "/train/battle",
    "/supercoach",
    "/openings",
    "/tools",
    "/tools/analysis",
    "/tools/editor",
    "/tools/next-move",
    "/tools/elo-calculator",
    "/explore",
    "/openings",
    "/blog",
    "/compare",
    "/leaderboard",
    "/tournaments",
    "/studies",
    "/clubs",
    "/watch",
    "/signup",
    "/login",
    "/donate",
  ];

  const now = new Date();
  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "" || path === "/blog" ? "weekly" : "monthly",
    priority:
      path === ""
        ? 1
        : path === "/scout" || path === "/play"
          ? 0.9
          : path === "/compare" || path === "/blog"
            ? 0.85
            : 0.7,
  }));

  const openingEntries: MetadataRoute.Sitemap = OPENING_ENTITIES.map((o) => ({
    url: `${SITE_URL}/openings/${o.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const blogEntries: MetadataRoute.Sitemap = allPosts().map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: new Date(p.date),
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  return [...staticEntries, ...openingEntries, ...blogEntries];
}
