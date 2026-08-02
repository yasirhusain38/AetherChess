"use client";

import { useEffect, useState } from "react";
import { GameReview } from "@/components/review/GameReview";
import { useQueryParams } from "@/lib/hooks/useQueryParams";
import { getGame } from "@/lib/storage";

export default function ReviewPage() {
  const { get } = useQueryParams();
  const gameId = get("game");
  const pgnParam = get("pgn");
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
