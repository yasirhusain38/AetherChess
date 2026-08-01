"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { GameReview } from "@/components/review/GameReview";
import { getGame } from "@/lib/storage";
import { PageLoading } from "@/components/ui/Skeleton";

function ReviewInner() {
  const search = useSearchParams();
  const gameId = search.get("game");
  const pgnParam = search.get("pgn");
  const [pgn, setPgn] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (pgnParam) {
      try {
        setPgn(decodeURIComponent(pgnParam));
      } catch {
        setPgn(pgnParam);
      }
      return;
    }
    if (gameId) {
      const g = getGame(gameId);
      if (g?.pgn) setPgn(g.pgn);
    }
  }, [gameId, pgnParam]);

  return <GameReview initialPgn={pgn} />;
}

export default function ReviewPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ReviewInner />
    </Suspense>
  );
}
