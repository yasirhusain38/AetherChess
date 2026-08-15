import { PiecePreloadLinks } from "@/components/chess/preloadPieces";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Free Chess Engine Analysis",
  description:
    "Quick local review: accuracy, move quality, and eval graph from a fast classifier. For full Stockfish WASM grades, use Game Review.",
  path: "/analyze",
  keywords: ["chess game review", "chess accuracy", "quick chess analysis"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PiecePreloadLinks />
      {children}
    </>
  );
}
