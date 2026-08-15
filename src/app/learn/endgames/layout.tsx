import { PiecePreloadLinks } from "@/components/chess/preloadPieces";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Free Chess Endgame Trainer — Lucena, Philidor, Tablebase",
  description:
    "Practice Lucena, Philidor, opposition, and basic mates. Live Syzygy tablebase shows WDL and DTZ. Free forever.",
  path: "/learn/endgames",
  keywords: ["chess endgame trainer", "lucena position", "philidor defense", "syzygy tablebase"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PiecePreloadLinks />
      {children}
    </>
  );
}
