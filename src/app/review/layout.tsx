import { PiecePreloadLinks } from "@/components/chess/preloadPieces";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Free Chess Game Review | Sigma→Clown Grades",
  description:
    "Unlimited game review: accuracy, move grades, evaluation graph, and coach report — free forever.",
  path: "/review",
  keywords: [
    "chess game review",
    "free chess analysis",
    "chessigma alternative",
  ],
});

export default function ReviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PiecePreloadLinks />
      {children}
    </>
  );
}
