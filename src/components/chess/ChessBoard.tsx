"use client";

import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Chess, type Square as ChessSquare } from "chess.js";
import { FILES, RANKS } from "@/lib/chess/constants";
import { getBoardTheme } from "@/lib/chess/themes";
import { ChessPiece } from "@/components/chess/ChessPiece";
import { cn } from "@/lib/utils";

export interface BoardMove {
  from: string;
  to: string;
  promotion?: "q" | "r" | "b" | "n";
}

interface ChessBoardProps {
  fen: string;
  orientation?: "white" | "black";
  interactive?: boolean;
  lastMove?: { from: string; to: string } | null;
  onMove?: (move: BoardMove) => boolean | void;
  /** Extra click handler (e.g. Crazyhouse drops) — if returns true, skip default select */
  onSquareClick?: (sq: string) => boolean | void;
  highlightSquares?: string[];
  className?: string;
  boardThemeId?: string;
  showLegalMoves?: boolean;
  showCoordinates?: boolean;
  allowBothSides?: boolean;
  /** Queue a move while it is not your turn */
  premoveEnabled?: boolean;
  premoveColor?: "w" | "b";
  queuedPremove?: { from: string; to: string } | null;
  onPremove?: (move: BoardMove) => void;
}

/** Memoized board — no remount on every FEN (was freezing play/review). */
export const ChessBoard = memo(function ChessBoard({
  fen,
  orientation = "white",
  interactive = true,
  lastMove = null,
  onMove,
  onSquareClick,
  highlightSquares = [],
  className,
  boardThemeId = "aether",
  showLegalMoves = true,
  showCoordinates = true,
  allowBothSides = false,
  premoveEnabled = false,
  premoveColor,
  queuedPremove = null,
  onPremove,
}: ChessBoardProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [legalTargets, setLegalTargets] = useState<string[]>([]);
  const [dragSq, setDragSq] = useState<string | null>(null);

  // Clear selection when position changes externally (opponent move, seek)
  useEffect(() => {
    setSelected(null);
    setLegalTargets([]);
    setDragSq(null);
  }, [fen]);

  const theme = getBoardTheme(boardThemeId);

  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const turn = chess.turn();
  const inCheck = chess.inCheck();
  const kingSquare = useMemo(() => {
    if (!inCheck) return null;
    for (const row of chess.board()) {
      for (const p of row) {
        if (p && p.type === "k" && p.color === turn) return p.square;
      }
    }
    return null;
  }, [chess, inCheck, turn]);

  const ranks = orientation === "white" ? [...RANKS].reverse() : [...RANKS];
  const files = orientation === "white" ? [...FILES] : [...FILES].reverse();

  const pieceMap = useMemo(() => {
    const map = new Map<string, { type: string; color: "w" | "b" }>();
    for (const row of chess.board()) {
      for (const p of row) {
        if (p) map.set(p.square, { type: p.type, color: p.color });
      }
    }
    return map;
  }, [chess]);

  const clearSelection = useCallback(() => {
    setSelected(null);
    setLegalTargets([]);
  }, []);

  const canControl = useCallback(
    (color: "w" | "b") => {
      if (allowBothSides) return color === turn;
      return color === turn;
    },
    [allowBothSides, turn],
  );

  const attemptMove = useCallback(
    (from: string, to: string) => {
      const piece = pieceMap.get(from);
      if (!piece) return false;
      // Validate move is legal before calling parent
      const legal = chess.moves({ square: from as ChessSquare, verbose: true });
      if (!legal.some((m) => m.to === to)) {
        clearSelection();
        return false;
      }
      const needsPromo =
        piece.type === "p" &&
        ((piece.color === "w" && to[1] === "8") || (piece.color === "b" && to[1] === "1"));
      const ok = onMove?.({
        from,
        to,
        promotion: needsPromo ? "q" : undefined,
      });
      clearSelection();
      return ok !== false;
    },
    [pieceMap, onMove, chess, clearSelection],
  );

  const premoveDests = useCallback(
    (from: string) => {
      if (!premoveEnabled || !premoveColor || turn === premoveColor) return [];
      const parts = fen.split(" ");
      parts[1] = premoveColor;
      try {
        const fake = new Chess(parts.join(" "));
        return fake.moves({ square: from as ChessSquare, verbose: true }).map((m) => m.to);
      } catch {
        return [];
      }
    },
    [premoveEnabled, premoveColor, turn, fen],
  );

  const selectSquare = useCallback(
    (sq: string) => {
      if (!interactive && !onSquareClick) return;
      if (onSquareClick?.(sq)) return;
      if (!interactive) return;
      const piece = pieceMap.get(sq);

      const premoving =
        premoveEnabled &&
        premoveColor &&
        turn !== premoveColor &&
        piece?.color === premoveColor;

      // Select own piece (or premove piece)
      if (piece && ((piece.color === turn && canControl(piece.color)) || premoving)) {
        if (selected === sq) {
          clearSelection();
          return;
        }
        setSelected(sq);
        const dests = premoving
          ? premoveDests(sq)
          : chess.moves({ square: sq as ChessSquare, verbose: true }).map((m) => m.to);
        setLegalTargets(dests);
        return;
      }

      // Try move / premove to square
      if (selected && legalTargets.includes(sq)) {
        if (premoveEnabled && premoveColor && turn !== premoveColor) {
          onPremove?.({ from: selected, to: sq });
          clearSelection();
          return;
        }
        attemptMove(selected, sq);
        return;
      }

      clearSelection();
    },
    [
      interactive,
      onSquareClick,
      pieceMap,
      canControl,
      turn,
      selected,
      legalTargets,
      chess,
      attemptMove,
      clearSelection,
      premoveEnabled,
      premoveColor,
      premoveDests,
      onPremove,
    ],
  );

  const onDragStart = (sq: string, e: React.DragEvent) => {
    if (!interactive) {
      e.preventDefault();
      return;
    }
    const piece = pieceMap.get(sq);
    if (!piece || piece.color !== turn || !canControl(piece.color)) {
      e.preventDefault();
      return;
    }
    setDragSq(sq);
    setSelected(sq);
    const moves = chess.moves({ square: sq as ChessSquare, verbose: true });
    setLegalTargets(moves.map((m) => m.to));
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", sq);
  };

  const onDrop = (to: string, e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const from = e.dataTransfer.getData("text/plain") || dragSq;
    setDragSq(null);
    if (!from) return;
    const moves = chess.moves({ square: from as ChessSquare, verbose: true });
    if (moves.some((m) => m.to === to)) attemptMove(from, to);
    else clearSelection();
  };

  // Keep board description short — a 32-piece dump breaks a11y trees / agent parsers
  const positionSummary = useMemo(() => {
    const n = pieceMap.size;
    return `Chess board, ${n} pieces, ${turn === "w" ? "White" : "Black"} to move${
      inCheck ? ", in check" : ""
    }`;
  }, [pieceMap.size, turn, inCheck]);

  return (
    <div
      className={cn("chess-board", className)}
      role="grid"
      aria-label={positionSummary}
      aria-rowcount={8}
      aria-colcount={8}
      style={
        {
          "--board-light": theme.light,
          "--board-dark": theme.dark,
          "--board-hl-from": theme.hlFrom,
          "--board-hl-to": theme.hlTo,
        } as React.CSSProperties
      }
    >
      <div className="chess-board-grid">
        {ranks.map((rank, ri) =>
          files.map((file, fi) => {
            const sq = `${file}${rank}`;
            const isLight = (ri + fi) % 2 === 1;
            const piece = pieceMap.get(sq);
            const isSelected = selected === sq;
            const isLast = Boolean(lastMove && (lastMove.from === sq || lastMove.to === sq));
            const isPremove = Boolean(
              queuedPremove && (queuedPremove.from === sq || queuedPremove.to === sq),
            );
            const isLegal = showLegalMoves && legalTargets.includes(sq);
            const isCapture = isLegal && Boolean(piece);
            const isKingCheck = kingSquare === sq;
            const isExtra = highlightSquares.includes(sq);
            const showFile = showCoordinates && ri === 7;
            const showRank = showCoordinates && fi === 0;

            return (
              <button
                key={sq}
                type="button"
                className={cn(
                  "square",
                  isLight ? "square-light" : "square-dark",
                  isSelected && "square-selected",
                  isLast && "square-last",
                  isPremove && "square-selected",
                  isKingCheck && "square-check",
                )}
                style={
                  isExtra && !isSelected
                    ? { boxShadow: "inset 0 0 0 3px rgba(192, 132, 252, 0.7)" }
                    : undefined
                }
                onClick={() => selectSquare(sq)}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                }}
                onDrop={(e) => onDrop(sq, e)}
                aria-label={
                  piece
                    ? `${sq}, ${piece.color === "w" ? "white" : "black"} ${piece.type}`
                    : sq
                }
              >
                {showRank && (
                  <span
                    className="coord coord-rank"
                    aria-hidden
                    style={{ color: isLight ? theme.dark : theme.light }}
                  >
                    {rank}
                  </span>
                )}
                {showFile && (
                  <span
                    className="coord coord-file"
                    aria-hidden
                    style={{ color: isLight ? theme.dark : theme.light }}
                  >
                    {file}
                  </span>
                )}
                {isLegal && !isCapture && <span className="legal-dot" aria-hidden />}
                {isLegal && isCapture && <span className="legal-ring" aria-hidden />}
                {piece && (
                  <ChessPiece
                    type={piece.type}
                    color={piece.color}
                    square={sq}
                    decorative
                    className={cn(
                      "piece",
                      interactive && piece.color === turn && "piece-draggable",
                    )}
                    draggable={interactive && piece.color === turn}
                    onDragStart={(e) => onDragStart(sq, e)}
                    onDragEnd={() => setDragSq(null)}
                    style={{ opacity: dragSq === sq ? 0.35 : 1 }}
                  />
                )}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
});
