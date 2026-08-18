import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/brand/", "/icons/", "/favicon.ico", "/icon.png", "/apple-icon.png"],
      disallow: ["/api/", "/settings", "/fairplay", "/moderation", "/design"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
