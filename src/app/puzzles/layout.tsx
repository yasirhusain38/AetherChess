import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Free Chess Puzzles — Daily, Streak, Storm & Rush",
  description:
    "Unlimited free chess tactics: daily puzzle, rated practice from master games, puzzle streak, storm, and puzzles from your own mistakes. No paywall.",
  path: "/puzzles",
  keywords: [
    "free chess puzzles",
    "chess puzzle rush",
    "daily chess puzzle",
    "tactics trainer free",
  ],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
