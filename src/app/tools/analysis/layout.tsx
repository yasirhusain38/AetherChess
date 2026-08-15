import { PiecePreloadLinks } from "@/components/chess/preloadPieces";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Free Chess Analysis Board",
  description:
    "Step through any PGN or FEN with free engine lines — unlimited browser analysis board.",
  path: "/tools/analysis",
  keywords: ["chess analysis board free", "online chess engine board"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PiecePreloadLinks />
      {children}
    </>
  );
}
