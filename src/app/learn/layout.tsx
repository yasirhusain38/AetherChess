import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Learn Chess Free — Courses, Endgames, Openings",
  description:
    "Free chess learning path: interactive courses, tablebase endgame trainer, opening repertoire with spaced repetition, and Supercoach from your games.",
  path: "/learn",
  keywords: [
    "learn chess free",
    "chess endgame trainer",
    "chess courses free",
    "opening repertoire trainer",
  ],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
