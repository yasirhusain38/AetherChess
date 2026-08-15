import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Your Glicko Ratings",
  description: "Bullet through endgame Glicko-2 on this device. Peak, RD, provisional flag. Not FIDE live.",
  path: "/ratings",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
