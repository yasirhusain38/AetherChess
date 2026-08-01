"use client";

import { useMemo, useState } from "react";
import { Chess } from "chess.js";
import { Compass } from "lucide-react";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { analyzePosition, formatEval } from "@/lib/chess/engine";
import { useSettings } from "@/lib/hooks/useSettings";

const START = new Chess().fen();

export default function NextMovePage() {
  const { settings } = useSettings();
  const [fen, setFen] = useState(START);
  const [depth, setDepth] = useState(3);
  const [error, setError] = useState<string | null>(null);

  const validFen = useMemo(() => {
    try {
      new Chess(fen);
      return true;
    } catch {
      return false;
    }
  }, [fen]);

  const engine = useMemo(() => {
    if (!validFen) return null;
    try {
      return analyzePosition(fen, depth, 3);
    } catch {
      return null;
    }
  }, [fen, depth, validFen]);

  return (
    <div className="space-y-6 page-enter max-w-3xl">
      <div>
        <div className="section-title flex items-center gap-2">
          <Compass size={12} /> Next move calculator
        </div>
        <h1 className="text-2xl font-semibold mt-1">Best move from any FEN</h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Paste a position — get Stockfish-style best move instantly. Mirrors Chessigma&apos;s free
          next-move tool.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-start">
        <ChessBoard
          fen={validFen ? fen : START}
          interactive={false}
          boardThemeId={settings.boardTheme}
          showLegalMoves={false}
          showCoordinates={settings.coord}
          lastMove={
            engine?.bestMove
              ? { from: engine.bestMove.from, to: engine.bestMove.to }
              : null
          }
        />
        <div className="panel p-4 space-y-4">
          <label className="block space-y-1">
            <span className="text-xs text-[var(--text-dim)]">FEN</span>
            <textarea
              className="input min-h-[88px] font-mono text-xs"
              value={fen}
              onChange={(e) => {
                setFen(e.target.value);
                setError(null);
                try {
                  new Chess(e.target.value);
                } catch {
                  setError("Invalid FEN");
                }
              }}
            />
          </label>
          {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
          <div className="flex gap-2">
            {[2, 3, 4].map((d) => (
              <button
                key={d}
                type="button"
                className={`chip ${depth === d ? "chip-active" : ""}`}
                onClick={() => setDepth(d)}
              >
                Depth {d}
              </button>
            ))}
          </div>
          {engine && (
            <div className="space-y-2">
              <div className="glass rounded-xl p-4 text-center">
                <div className="text-[10px] uppercase text-[var(--text-dim)]">Best move</div>
                <div className="text-3xl font-mono font-semibold text-emerald-300 mt-1">
                  {engine.bestMove?.san ?? "—"}
                </div>
                <div className="text-sm text-[var(--text-muted)] mt-1">
                  {formatEval(engine.scoreCp)}
                </div>
              </div>
              {engine.lines[0]?.pv?.length ? (
                <div className="text-xs font-mono text-[var(--text-dim)]">
                  Line: {engine.lines[0].pv.slice(0, 10).join(" ")}
                </div>
              ) : null}
            </div>
          )}
          <button
            type="button"
            className="btn btn-secondary w-full"
            onClick={() => setFen(START)}
          >
            Reset start position
          </button>
        </div>
      </div>
    </div>
  );
}
