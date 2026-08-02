import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Your Saved Chess Games",
  description:
    "Browse locally saved Aether games, filter by result, and open full free reviews.",
  path: "/games",
  keywords: ["chess game history", "saved chess games", "pgn library"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
