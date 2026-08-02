import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Your Chess Profile & Stats",
  description:
    "Track XP, streaks, games played, puzzle scores, and ratings across bullet, blitz, rapid, and classical.",
  path: "/profile",
  keywords: ["chess profile", "chess stats tracker", "chess rating history"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
