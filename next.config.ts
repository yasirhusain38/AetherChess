import type { NextConfig } from "next";

const securityHeaders = [
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // credentialless: SharedArrayBuffer-ready Stockfish without breaking most embeds
  { key: "Cross-Origin-Embedder-Policy", value: "credentialless" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const immutableYear = "public, max-age=31536000, immutable";
const staticDay = "public, max-age=86400, stale-while-revalidate=604800";

const nextConfig: NextConfig = {
  // Tree-shake heavy icon/chart packages
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts", "chess.js"],
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
  // Compress responses (Vercel also gzips; helps self-host / node start)
  compress: true,
  poweredByHeader: false,
  // Prefer modern image formats when next/image is used
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/engine/:path*",
        headers: [
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
          { key: "Cache-Control", value: immutableYear },
        ],
      },
      {
        source: "/pieces/:path*",
        headers: [{ key: "Cache-Control", value: immutableYear }],
      },
      {
        source: "/icons/:path*",
        headers: [{ key: "Cache-Control", value: immutableYear }],
      },
      {
        source: "/brand/:path*",
        headers: [{ key: "Cache-Control", value: immutableYear }],
      },
      {
        source: "/og/:path*",
        headers: [{ key: "Cache-Control", value: staticDay }],
      },
      {
        source: "/manifest.webmanifest",
        headers: [{ key: "Cache-Control", value: staticDay }],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
        ],
      },
      // Note: do not override /_next/static Cache-Control — Next.js owns those headers.
    ];
  },
};

export default nextConfig;
