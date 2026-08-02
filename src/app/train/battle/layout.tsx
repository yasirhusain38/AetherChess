import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Puzzle Battle",
  description: "Race through tactics in a free 1v1-style puzzle battle session.",
  path: "/train/battle",
  keywords: ["chess puzzle battle", "puzzle rush free"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
