"use client";

import { useCallback, useMemo, useState } from "react";
import { Chess } from "chess.js";
import { FILES, RANKS } from "@/lib/chess/constants";
import { ChessPiece } from "@/components/chess/ChessPiece";
import type { Arrow } from "@/lib/review/types";
import { cn } from "@/lib/utils";

const LIGHT = "#ebecd0";
const DARK = "#779556";
const HL_FROM = "rgba(246, 246, 105, 0.55)";
const HL_TO = "rgba(246, 246, 105, 0.55)";

export function ReviewBoard({
  fen,
  orientation = "white",
  lastMove,
  arrows = [],
  interactive = false,
  onMove,
  className,
}: {
  fen: string;
  orientation?: "white" | "black";
  lastMove?: { from: string; to: string } | null;
  arrows?: Arrow[];
  interactive?: boolean;
  onMove?: (from: string, to: string) => boolean | void;
  className?: string;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [legal, setLegal] = useState<string[]>([]);

  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const ranks = orientation === "white" ? [...RANKS].reverse() : [...RANKS];
  const files = orientation === "white" ? [...FILES] : [...FILES].reverse();

  const pieceMap = useMemo(() => {
    const m = new Map<string, { type: string; color: "w" | "b" }>();
    for (const row of chess.board()) {
      for (const p of row) {
        if (p) m.set(p.square, { type: p.type, color: p.color });
      }
    }
    return m;
  }, [chess]);

  const sqToXY = useCallback(
    (sq: string) => {
      const file = sq.charCodeAt(0) - 97;
      const rank = Number(sq[1]) - 1;
      const x = orientation === "white" ? file : 7 - file;
      const y = orientation === "white" ? 7 - rank : rank;
      return { x, y };
    },
    [orientation],
  );

  const onSquare = (sq: string) => {
    if (!interactive) return;
    if (selected) {
      if (legal.includes(sq) || selected === sq) {
        if (selected !== sq) onMove?.(selected, sq);
        setSelected(null);
        setLegal([]);
        return;
      }
    }
    const p = pieceMap.get(sq);
    if (p && p.color === chess.turn()) {
      setSelected(sq);
      setLegal(
        chess
          .moves({ square: sq as never, verbose: true })
          .map((mv) => mv.to),
      );
    } else {
      setSelected(null);
      setLegal([]);
    }
  };

  return (
    <div
      className={cn(
        "relative w-full aspect-square max-h-[min(52dvh,420px)] mx-auto rounded-lg overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.45)] select-none",
        className,
      )}
    >
      <div className="absolute inset-0 grid grid-cols-8 grid-rows-8">
        {ranks.map((r, ri) =>
          files.map((f, fi) => {
            const sq = `${f}${r}`;
            const light = (fi + ri) % 2 === 0;
            const isLast =
              lastMove && (lastMove.from === sq || lastMove.to === sq);
            const piece = pieceMap.get(sq);
            const isSel = selected === sq;
            const isLegal = legal.includes(sq);
            return (
              <button
                key={sq}
                type="button"
                onClick={() => onSquare(sq)}
                className="relative flex items-center justify-center"
                aria-label={
                  piece
                    ? `${sq}, ${piece.color === "w" ? "white" : "black"} ${piece.type}`
                    : sq
                }
                style={{
                  background: isLast ? HL_FROM : light ? LIGHT : DARK,
                  boxShadow: isSel ? "inset 0 0 0 3px #81b64c" : undefined,
                }}
              >
                {isLegal && !piece && (
                  <span className="absolute w-[28%] h-[28%] rounded-full bg-black/25" />
                )}
                {isLegal && piece && (
                  <span className="absolute inset-[8%] rounded-sm border-[3px] border-black/30" />
                )}
                {piece && (
                  <ChessPiece
                    type={piece.type}
                    color={piece.color}
                    className="w-[88%] h-[88%] pointer-events-none"
                  />
                )}
                {fi === 0 && (
                  <span
                    className="absolute left-0.5 top-0.5 text-[10px] font-bold opacity-70"
                    style={{ color: light ? DARK : LIGHT }}
                  >
                    {r}
                  </span>
                )}
                {ri === 7 && (
                  <span
                    className="absolute right-0.5 bottom-0.5 text-[10px] font-bold opacity-70"
                    style={{ color: light ? DARK : LIGHT }}
                  >
                    {f}
                  </span>
                )}
              </button>
            );
          }),
        )}
      </div>

      {/* Arrows overlay */}
      <svg
        className="absolute inset-0 pointer-events-none z-10"
        viewBox="0 0 8 8"
        preserveAspectRatio="none"
      >
        <defs>
          {arrows.map((a, i) => (
            <marker
              key={`m${i}`}
              id={`arrowhead-${i}`}
              markerWidth="0.65"
              markerHeight="0.65"
              refX="0.28"
              refY="0.32"
              orient="auto"
            >
              <path d="M0,0 L0.65,0.32 L0,0.64 Z" fill={a.color} />
            </marker>
          ))}
        </defs>
        {arrows.map((a, i) => {
          const s = sqToXY(a.from);
          const e = sqToXY(a.to);
          const x1 = s.x + 0.5;
          const y1 = s.y + 0.5;
          const x2 = e.x + 0.5;
          const y2 = e.y + 0.5;
          // shorten toward target for arrowhead
          const dx = x2 - x1;
          const dy = y2 - y1;
          const len = Math.hypot(dx, dy) || 1;
          const ux = dx / len;
          const uy = dy / len;
          const endX = x2 - ux * 0.28;
          const endY = y2 - uy * 0.28;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={endX}
              y2={endY}
              stroke={a.color}
              strokeWidth={0.28}
              strokeLinecap="round"
              markerEnd={`url(#arrowhead-${i})`}
              opacity={0.95}
            />
          );
        })}
      </svg>
    </div>
  );
}

export function ReviewEvalBar({
  scoreCp,
  className,
}: {
  scoreCp: number;
  className?: string;
}) {
  const clamped = Math.max(-1000, Math.min(1000, scoreCp));
  const whitePct = 50 + (clamped / 1000) * 50;
  const label =
    Math.abs(scoreCp) > 90000
      ? scoreCp > 0
        ? "M"
        : "-M"
      : (() => {
          const p = (scoreCp / 100).toFixed(2);
          return scoreCp >= 0 ? `+${p}` : p;
        })();

  return (
    <div
      className={cn(
        "relative w-8 sm:w-9 rounded-md overflow-hidden border border-white/10 bg-[#1a1a1a] flex flex-col",
        className,
      )}
      title={label}
    >
      <div className="flex-1 relative">
        <div
          className="absolute bottom-0 inset-x-0 bg-[#f0f0f0] transition-[height] duration-300"
          style={{ height: `${whitePct}%` }}
        />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span
            className="text-[10px] font-mono font-bold mix-blend-difference text-white"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}
