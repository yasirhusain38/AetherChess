"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import { Radio } from "lucide-react";
import { LazyChessBoard as ChessBoard } from "@/components/chess/lazyBoard";
import { useSettings } from "@/lib/hooks/useSettings";
import { useChessHotkeys } from "@/lib/hooks/useChessHotkeys";

export default function BroadcastPage() {
  const { settings } = useSettings();
  const [pgn, setPgn] = useState("");
  const [cursor, setCursor] = useState(0);

  const sans = useMemo(() => {
    try {
      const c = new Chess();
      c.loadPgn(pgn, { strict: false } as never);
      return c.history();
    } catch {
      return [];
    }
  }, [pgn]);

  const { fen, lastMove } = useMemo(() => {
    const c = new Chess();
    let lm: { from: string; to: string } | null = null;
    for (const s of sans.slice(0, cursor)) {
      try {
        const m = c.move(s);
        if (m) lm = { from: m.from, to: m.to };
      } catch {
        break;
      }
    }
    return { fen: c.fen(), lastMove: lm };
  }, [sans, cursor]);

  useChessHotkeys({
    enabled: sans.length > 0,
    onLeft: () => setCursor((c) => Math.max(0, c - 1)),
    onRight: () => setCursor((c) => Math.min(sans.length, c + 1)),
    onHome: () => setCursor(0),
    onEnd: () => setCursor(sans.length),
  });

  return (
    <div className="max-w-3xl mx-auto space-y-5 page-enter">
      <header>
        <div className="section-title">Broadcast</div>
        <h1 className="text-3xl font-semibold mt-1 flex items-center gap-2">
          <Radio className="text-emerald-400" />
          Event board
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-2">
          Paste a live or round PGN. This is a viewer — not a multi-board FIDE studio. Arrow keys
          step the game. Open Review to grade it.
        </p>
      </header>
      <textarea
        className="input min-h-[120px] font-mono text-xs"
        placeholder="Paste event PGN…"
        value={pgn}
        onChange={(e) => {
          setPgn(e.target.value);
          setCursor(0);
        }}
      />
      <div className="max-w-[min(100%,520px)]">
        <ChessBoard
          fen={fen}
          lastMove={lastMove}
          interactive={false}
          boardThemeId={settings.boardTheme}
          showCoordinates={settings.coord}
        />
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        <button type="button" className="btn btn-secondary !text-sm" onClick={() => setCursor(0)}>
          Start
        </button>
        <button
          type="button"
          className="btn btn-secondary !text-sm"
          onClick={() => setCursor((c) => Math.max(0, c - 1))}
        >
          Prev
        </button>
        <button
          type="button"
          className="btn btn-secondary !text-sm"
          onClick={() => setCursor((c) => Math.min(sans.length, c + 1))}
        >
          Next
        </button>
        <span className="text-xs font-mono text-[var(--text-dim)]">
          {cursor}/{sans.length}
        </span>
        {pgn.trim() && (
          <Link
            href={`/review?pgn=${encodeURIComponent(pgn.slice(0, 1800))}`}
            className="btn btn-primary !text-sm"
          >
            Review this PGN
          </Link>
        )}
      </div>
    </div>
  );
}
