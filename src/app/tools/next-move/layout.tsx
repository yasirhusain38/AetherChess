import { PiecePreloadLinks } from "@/components/chess/preloadPieces";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "What Move Should I Play Next — Stockfish 18",
  description:
    "Play any chess move and see the full official opening and variation name for White and Black. Pick any line to practice. Stockfish 18 suggests the reply. Real master games with year — free.",
  path: "/tools/next-move",
  keywords: [
    "chess next move",
    "what move should I play",
    "stockfish next move",
    "chess opening explorer",
    "nextchessmove alternative",
  ],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PiecePreloadLinks />
      {children}
    </>
  );
}
