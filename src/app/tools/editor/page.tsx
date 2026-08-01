"use client";

import { useState } from "react";
import Link from "next/link";
import { Chess, type Square } from "chess.js";
import { Copy, LayoutGrid, RotateCcw } from "lucide-react";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { useSettings } from "@/lib/hooks/useSettings";
import { cn } from "@/lib/utils";

const PIECES = ["K", "Q", "R", "B", "N", "P", "k", "q", "r", "b", "n", "p"] as const;

export default function BoardEditorPage() {
  const { settings } = useSettings();
  const [fen, setFen] = useState(new Chess().fen());
  const [selected, setSelected] = useState<(typeof PIECES)[number] | "x" | null>("P");
  const [copied, setCopied] = useState(false);
  const [turn, setTurn] = useState<"w" | "b">("w");

  const clear = () => setFen("8/8/8/8/8/8/8/8 w - - 0 1");
  const start = () => {
    setFen(new Chess().fen());
    setTurn("w");
  };

  const copyFen = async () => {
    await navigator.clipboard.writeText(fen);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const analyzeHref = `/tools/analysis?fen=${encodeURIComponent(fen)}`;

  // Build clickable board using ChessBoard with onMove disabled — use piece placement via drop simulation
  const placeMove = (m: { from: string; to: string }) => {
    // drag existing piece
    const c = new Chess(fen);
    const piece = c.get(m.from as Square);
    if (!piece) return false;
    c.remove(m.from as Square);
    try {
      c.put(piece, m.to as Square);
    } catch {
      return false;
    }
    const parts = c.fen().split(" ");
    parts[1] = turn;
    setFen(parts.join(" "));
    return true;
  };

  return (
    <div className="space-y-6 page-enter">
      <div>
        <div className="section-title flex items-center gap-2">
          <LayoutGrid size={12} /> Board editor
        </div>
        <h1 className="text-2xl font-semibold mt-1">Set up any position</h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Place pieces, copy FEN, open analysis — same flow as Chessigma&apos;s board editor.
        </p>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
        <div className="max-w-[min(100%,560px)] space-y-3">
          <ChessBoard
            fen={fen}
            interactive
            onMove={placeMove}
            boardThemeId={settings.boardTheme}
            showLegalMoves={false}
            showCoordinates={settings.coord}
          />
          <p className="text-xs text-[var(--text-dim)]">
            Drag pieces on the board to move them. Use the palette + click-empty is limited —
            paste FEN for complex setups.
          </p>
        </div>

        <div className="panel p-4 space-y-4">
          <div>
            <div className="section-title mb-2">Palette</div>
            <div className="flex flex-wrap gap-1.5">
              {PIECES.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={cn(
                    "w-9 h-9 rounded-lg border text-lg font-serif",
                    selected === p
                      ? "border-emerald-400 bg-emerald-500/15"
                      : "border-white/10 hover:border-white/25",
                  )}
                  onClick={() => setSelected(p)}
                  title={`Select ${p}`}
                >
                  {glyph(p)}
                </button>
              ))}
              <button
                type="button"
                className={cn(
                  "w-9 h-9 rounded-lg border text-xs font-bold",
                  selected === "x"
                    ? "border-red-400 bg-red-500/15"
                    : "border-white/10",
                )}
                onClick={() => setSelected("x")}
              >
                ⌫
              </button>
            </div>
            <p className="text-[11px] text-[var(--text-dim)] mt-2">
              Select a piece then use FEN paste for precision (full click-to-place landing next).
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              className={cn("chip flex-1 justify-center", turn === "w" && "chip-active")}
              onClick={() => {
                setTurn("w");
                const p = fen.split(" ");
                p[1] = "w";
                setFen(p.join(" "));
              }}
            >
              White to move
            </button>
            <button
              type="button"
              className={cn("chip flex-1 justify-center", turn === "b" && "chip-active")}
              onClick={() => {
                setTurn("b");
                const p = fen.split(" ");
                p[1] = "b";
                setFen(p.join(" "));
              }}
            >
              Black to move
            </button>
          </div>

          <div>
            <div className="section-title mb-2">FEN</div>
            <textarea
              className="input min-h-[72px] font-mono text-xs"
              value={fen}
              onChange={(e) => {
                try {
                  new Chess(e.target.value);
                  setFen(e.target.value);
                  setTurn(e.target.value.split(" ")[1] === "b" ? "b" : "w");
                } catch {
                  setFen(e.target.value);
                }
              }}
            />
          </div>

          <div className="flex flex-col gap-2">
            <button type="button" className="btn btn-secondary" onClick={copyFen}>
              <Copy size={14} /> {copied ? "Copied" : "Copy FEN"}
            </button>
            <Link href={analyzeHref} className="btn btn-primary">
              Analyze position
            </Link>
            <button type="button" className="btn btn-ghost" onClick={start}>
              <RotateCcw size={14} /> Starting position
            </button>
            <button type="button" className="btn btn-ghost" onClick={clear}>
              Clear board
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function glyph(p: string) {
  const map: Record<string, string> = {
    K: "♔",
    Q: "♕",
    R: "♖",
    B: "♗",
    N: "♘",
    P: "♙",
    k: "♚",
    q: "♛",
    r: "♜",
    b: "♝",
    n: "♞",
    p: "♟",
  };
  return map[p] || p;
}
