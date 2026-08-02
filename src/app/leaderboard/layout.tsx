import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chess Leaderboard & Friends Ladder",
  description:
    "Publish your local rating, share a friend code, and climb the Aether ladder. Free social chess comparison.",
  path: "/leaderboard",
  keywords: ["chess leaderboard", "chess friends ladder", "chess rating"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
