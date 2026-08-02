"use client";

import { useMemo, useState } from "react";
import { Chess } from "chess.js";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { useSettings } from "@/lib/hooks/useSettings";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function SharedStudyClient({ pgn, notes }: { pgn: string; notes: string }) {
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

  const [cursor, setCursor] = useState(0);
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
    <div className="grid md:grid-cols-2 gap-4 items-start">
      <div className="space-y-2 max-w-[min(100%,480px)]">
        <ChessBoard
          fen={fen}
          interactive={false}
          boardThemeId={settings.boardTheme}
          showCoordinates={settings.coord}
          showLegalMoves={false}
        />
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setCursor((c) => Math.max(0, c - 1))}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setCursor((c) => Math.min(sans.length, c + 1))}
          >
            <ChevronRight size={16} />
          </button>
          <span className="text-xs text-[var(--text-dim)] self-center font-mono">
            {cursor}/{sans.length}
          </span>
        </div>
      </div>
      <div className="panel p-4 space-y-3">
        <div className="section-title">Moves</div>
        <div className="font-mono text-xs text-[var(--text-muted)] max-h-40 overflow-y-auto">
          {sans.join(" ") || "No moves"}
        </div>
        {notes && (
          <>
            <div className="section-title">Notes</div>
            <p className="text-sm text-[var(--text-muted)] whitespace-pre-wrap">{notes}</p>
          </>
        )}
      </div>
    </div>
  );
}
