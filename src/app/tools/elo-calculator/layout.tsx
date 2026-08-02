import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chess Elo Calculator",
  description: "Estimate rating change after a win, draw, or loss with K-factor options.",
  path: "/tools/elo-calculator",
  keywords: ["chess elo calculator", "rating change calculator"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
