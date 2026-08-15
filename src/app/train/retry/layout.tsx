import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Retry Your Chess Mistakes — Interactive Exercises",
  description:
    "Turn review blunders into hidden-answer exercises. Find the better move. Recurring mistakes stay in your training queue. Free.",
  path: "/train/retry",
  keywords: ["chess mistake trainer", "retry blunders", "learn from chess mistakes"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
