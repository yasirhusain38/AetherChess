"use client";

import { useState } from "react";
import { Camera, Loader2, RotateCcw } from "lucide-react";
import { Chess } from "chess.js";
import {
  detectBoardFromImage,
  emptyGrid,
  fenFromGrid,
  fenToPgn,
  type PieceCode,
} from "@/lib/vision/boardFromImage";
import { ChessPiece } from "@/components/chess/ChessPiece";
import { cn } from "@/lib/utils";

const PALETTE: { code: PieceCode; label: string }[] = [
  { code: "", label: "Empty" },
  { code: "wp", label: "wP" },
  { code: "wn", label: "wN" },
  { code: "wb", label: "wB" },
  { code: "wr", label: "wR" },
  { code: "wq", label: "wQ" },
  { code: "wk", label: "wK" },
  { code: "bp", label: "bP" },
  { code: "bn", label: "bN" },
  { code: "bb", label: "bB" },
  { code: "br", label: "bR" },
  { code: "bq", label: "bQ" },
  { code: "bk", label: "bK" },
];

export function PhotoBoardImport({
  onPgn,
}: {
  onPgn: (pgn: string) => void;
}) {
  const [grid, setGrid] = useState<PieceCode[][]>(emptyGrid());
  const [stm, setStm] = useState<"w" | "b">("w");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(
    "Upload a board photo or a Chess.com / Lichess screenshot. Tighten the crop to the 64 squares for best results.",
  );
  const [brush, setBrush] = useState<PieceCode>("wp");
  const [preview, setPreview] = useState<string | null>(null);

  const fen = fenFromGrid(grid, stm);

  const onFile = async (file: File | null) => {
    if (!file) return;
    setBusy(true);
    setPreview(URL.createObjectURL(file));
    try {
      const det = await detectBoardFromImage(file);
      setGrid(det.grid);
      setNote(det.note);
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Could not read image.");
    } finally {
      setBusy(false);
    }
  };

  const send = () => {
    try {
      new Chess(fen);
    } catch {
      setNote("Invalid position — check kings and pawn ranks.");
      return;
    }
    onPgn(fenToPgn(fen));
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-[var(--text-muted)]">{note}</p>
      <div className="flex flex-wrap gap-2">
        <label className="btn btn-secondary cursor-pointer !text-sm">
          <Camera size={16} />
          {busy ? "Reading…" : "Upload photo / screenshot"}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            disabled={busy}
            onChange={(e) => void onFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <button
          type="button"
          className="btn btn-ghost !text-sm"
          onClick={() => {
            setGrid(emptyGrid());
            setNote("Board cleared.");
          }}
        >
          <RotateCcw size={14} />
          Clear
        </button>
      </div>

      {busy && (
        <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
          <Loader2 className="animate-spin" size={16} /> Detecting 8×8 and matching pieces…
        </div>
      )}

      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt="Upload preview"
          className="max-h-32 rounded-lg border border-white/10 object-contain"
        />
      )}

      <div className="flex flex-wrap gap-1">
        {PALETTE.map((p) => (
          <button
            key={p.label}
            type="button"
            className={cn(
              "h-8 min-w-8 px-1.5 rounded-lg border text-[10px] font-mono",
              brush === p.code
                ? "border-emerald-400 bg-emerald-500/15"
                : "border-white/10",
            )}
            onClick={() => setBrush(p.code)}
            aria-label={p.label}
          >
            {p.code ? (
              <ChessPiece
                type={p.code[1]}
                color={p.code[0]}
                decorative
                className="!w-6 !h-6"
              />
            ) : (
              "·"
            )}
          </button>
        ))}
      </div>

      <div
        className="grid grid-cols-8 max-w-[min(100%,360px)] aspect-square overflow-hidden rounded-xl border border-white/10"
        role="grid"
        aria-label="Detected board — tap to correct"
      >
        {grid.map((row, r) =>
          row.map((cell, f) => {
            const light = (r + f) % 2 === 0;
            return (
              <button
                key={`${r}${f}`}
                type="button"
                className={cn(
                  "flex items-center justify-center",
                  light ? "bg-[#ebecd0]" : "bg-[#739552]",
                )}
                onClick={() => {
                  setGrid((g) => {
                    const n = g.map((row) => [...row]);
                    n[r][f] = n[r][f] === brush ? "" : brush;
                    return n;
                  });
                }}
                aria-label={`square ${r},${f}`}
              >
                {cell && (
                  <ChessPiece
                    type={cell[1]}
                    color={cell[0]}
                    decorative
                    className="!w-[85%] !h-[85%]"
                  />
                )}
              </button>
            );
          }),
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="text-[var(--text-dim)]">Side to move</span>
        {(["w", "b"] as const).map((c) => (
          <button
            key={c}
            type="button"
            className={cn("chip !text-xs", stm === c && "chip-active")}
            onClick={() => setStm(c)}
          >
            {c === "w" ? "White" : "Black"}
          </button>
        ))}
      </div>
      <p className="text-[10px] font-mono text-[var(--text-dim)] break-all">{fen}</p>
      <button type="button" className="btn btn-primary" onClick={send}>
        Review this position
      </button>
    </div>
  );
}
