"use client";

import { useMemo, useState } from "react";
import { Chess } from "chess.js";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { useSettings } from "@/lib/hooks/useSettings";

export function PublicGameReplay({ pgn }: { pgn: string }) {
  const { settings } = useSettings();
  const sans = useMemo(() => {
    try {
      const c = new Chess();
      c.loadPgn(pgn, { strict: false } as never);
      return c.history();
    } catch {
      return [];
    }
  }, [pgn]);

  const [cursor, setCursor] = useState(sans.length);

  const fen = useMemo(() => {
    const c = new Chess();
    for (let i = 0; i < cursor; i++) {
      try {
        c.move(sans[i]);
      } catch {
        break;
      }
    }
    return c.fen();
  }, [sans, cursor]);

  return (
    <div className="space-y-2 max-w-[min(100%,480px)]">
      <ChessBoard
        fen={fen}
        interactive={false}
        boardThemeId={settings.boardTheme}
        showCoordinates={settings.coord}
        showLegalMoves={false}
      />
      <div className="flex flex-wrap gap-2 items-center">
        <button
          type="button"
          className="btn btn-secondary !py-1.5"
          onClick={() => setCursor(0)}
          aria-label="Start position"
        >
          Start
        </button>
        <button
          type="button"
          className="btn btn-secondary !p-2"
          onClick={() => setCursor((c) => Math.max(0, c - 1))}
          aria-label="Previous move"
        >
          <ChevronLeft size={16} aria-hidden />
        </button>
        <button
          type="button"
          className="btn btn-secondary !p-2"
          onClick={() => setCursor((c) => Math.min(sans.length, c + 1))}
          aria-label="Next move"
        >
          <ChevronRight size={16} aria-hidden />
        </button>
        <button
          type="button"
          className="btn btn-secondary !py-1.5"
          onClick={() => setCursor(sans.length)}
          aria-label="Final position"
        >
          End
        </button>
        <span className="text-xs text-[var(--text-dim)] font-mono">
          {cursor}/{sans.length}
        </span>
      </div>
    </div>
  );
}
