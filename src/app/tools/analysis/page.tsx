"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import { ChevronLeft, ChevronRight, Cpu, Sparkles } from "lucide-react";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { EvalBar } from "@/components/chess/EvalBar";
import { analyzePosition, formatEval } from "@/lib/chess/engine";
import { useSettings } from "@/lib/hooks/useSettings";
import { cn } from "@/lib/utils";

const START = new Chess().fen();

export default function ToolsAnalysisPage() {
  const { settings } = useSettings();
  const [fen, setFen] = useState(START);
  const [pgn, setPgn] = useState("");
  const [sans, setSans] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const [engineOn, setEngineOn] = useState(true);
  const [depth, setDepth] = useState(3);

  const loadPgn = () => {
    try {
      const c = new Chess();
      c.loadPgn(pgn, { strict: false } as never);
      const h = c.history();
      setSans(h);
      setCursor(h.length);
      c.reset();
      for (const s of h) c.move(s);
      setFen(c.fen());
    } catch {
      /* ignore */
    }
  };

  const fenAt = useMemo(() => {
    const c = new Chess();
    for (let i = 0; i < cursor && i < sans.length; i++) {
      try {
        c.move(sans[i]);
      } catch {
        break;
      }
    }
    return c.fen();
  }, [sans, cursor]);

  const displayFen = sans.length ? fenAt : fen;

  const engine = useMemo(() => {
    if (!engineOn) return null;
    try {
      return analyzePosition(displayFen, depth, 3);
    } catch {
      return null;
    }
  }, [displayFen, engineOn, depth]);

  const lastMove =
    cursor > 0 && sans.length
      ? (() => {
          const c = new Chess();
          let m = null as { from: string; to: string } | null;
          for (let i = 0; i < cursor; i++) {
            try {
              const mv = c.move(sans[i]);
              if (mv) m = { from: mv.from, to: mv.to };
            } catch {
              break;
            }
          }
          return m;
        })()
      : null;

  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    const c = new Chess(displayFen);
    try {
      const moved = c.move({
        from: m.from,
        to: m.to,
        promotion: (m.promotion as "q") || "q",
      });
      if (!moved) return false;
      const next = [...sans.slice(0, cursor), moved.san];
      setSans(next);
      setCursor(next.length);
      setFen(c.fen());
      return true;
    } catch {
      return false;
    }
  };

  return (
    <div className="space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="section-title flex items-center gap-2">
            <Sparkles size={12} /> Analysis board
          </div>
          <h1 className="text-2xl font-semibold mt-1">Free online engine board</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Step through games, toggle engine lines, and explore variations — free in the browser.
          </p>
        </div>
        <Link href="/analyze" className="btn btn-secondary !text-sm">
          Full game report
        </Link>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
        <div className="flex gap-3 max-w-[min(100%,600px)]">
          {engine && (
            <EvalBar scoreCp={engine.scoreCp} className="hidden sm:flex h-auto min-h-[280px]" />
          )}
          <div className="flex-1 space-y-3">
            <ChessBoard
              fen={displayFen}
              interactive
              lastMove={lastMove}
              onMove={onMove}
              boardThemeId={settings.boardTheme}
              showLegalMoves={settings.showLegalMoves}
              showCoordinates={settings.coord}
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
              <button
                type="button"
                className="btn btn-ghost !text-sm"
                onClick={() => {
                  setSans([]);
                  setCursor(0);
                  setFen(START);
                  setPgn("");
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        <div className="panel p-4 space-y-4">
          <div>
            <div className="section-title mb-2">Load PGN</div>
            <textarea
              className="input min-h-[100px] font-mono text-xs"
              value={pgn}
              onChange={(e) => setPgn(e.target.value)}
              placeholder="Paste PGN…"
            />
            <button type="button" className="btn btn-primary w-full mt-2" onClick={loadPgn}>
              Load
            </button>
          </div>
          <div>
            <div className="section-title mb-2">FEN</div>
            <input
              className="input font-mono text-xs"
              value={displayFen}
              onChange={(e) => {
                try {
                  new Chess(e.target.value);
                  setFen(e.target.value);
                  setSans([]);
                  setCursor(0);
                } catch {
                  /* invalid */
                }
              }}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={engineOn}
              onChange={(e) => setEngineOn(e.target.checked)}
            />
            <Cpu size={14} /> Engine on
          </label>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-[var(--text-dim)]">Depth</span>
            {[2, 3, 4].map((d) => (
              <button
                key={d}
                type="button"
                className={cn("chip", depth === d && "chip-active")}
                onClick={() => setDepth(d)}
              >
                {d}
              </button>
            ))}
          </div>
          {engine && (
            <div className="glass rounded-xl p-3 space-y-1 text-sm">
              <div className="font-mono text-emerald-300">
                {formatEval(engine.scoreCp)}
              </div>
              <div className="text-[var(--text-muted)]">
                Best:{" "}
                <span className="font-mono text-white">
                  {engine.bestMove?.san ?? "—"}
                </span>
              </div>
              {engine.lines[0]?.pv?.length ? (
                <div className="font-mono text-xs text-[var(--text-dim)]">
                  {engine.lines[0].pv.slice(0, 8).join(" ")}
                </div>
              ) : null}
            </div>
          )}
          <div className="font-mono text-xs text-[var(--text-muted)] max-h-32 overflow-y-auto">
            {sans.join(" ") || "No moves yet — play on the board."}
          </div>
        </div>
      </div>
    </div>
  );
}
