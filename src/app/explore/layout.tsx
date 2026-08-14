import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Free Chess Opening Explorer — Stats, Filters & Player Mode",
  description:
    "Statistical chess opening explorer with move frequency, win/draw/loss rates, rating & time-control filters, masters DB, and player explorer. Free forever.",
  path: "/explore",
  keywords: [
    "chess opening explorer",
    "lichess opening explorer free",
    "chess move statistics",
    "opening win rates by rating",
  ],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
