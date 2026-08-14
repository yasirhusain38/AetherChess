"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Chess } from "chess.js";
import { Lightbulb, RotateCcw } from "lucide-react";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { matchPuzzleSan, type Puzzle } from "@/lib/puzzles";
import { useSettings } from "@/lib/hooks/useSettings";
import { playSound } from "@/lib/chess/sound";
import { cn } from "@/lib/utils";

export function PuzzlePlayer({
  puzzle,
  onSolved,
  onFailed,
  showTheme = true,
}: {
  puzzle: Puzzle;
  onSolved: () => void;
  onFailed: () => void;
  showTheme?: boolean;
}) {
  const { settings } = useSettings();
  const [fen, setFen] = useState(puzzle.fen);
  const [idx, setIdx] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [msg, setMsg] = useState("Find the best move.");
  const [done, setDone] = useState<"ok" | "fail" | null>(null);

  const reset = useCallback(() => {
    setFen(puzzle.fen);
    setIdx(0);
    setHintLevel(0);
    setMsg("Find the best move.");
    setDone(null);
  }, [puzzle]);

  useEffect(() => {
    setFen(puzzle.fen);
    setIdx(0);
    setHintLevel(0);
    setMsg("Find the best move.");
    setDone(null);
  }, [puzzle]);

  const expected = puzzle.solutionSan[idx];
  const hintText = useMemo(() => {
    if (hintLevel <= 0) return null;
    if (hintLevel === 1) return puzzle.hint || `Theme: ${puzzle.theme}`;
    if (hintLevel === 2 && expected) {
      const piece = expected[0];
      const isPawn = piece === piece.toLowerCase() && piece !== "O";
      return isPawn || expected[0] === expected[0].toLowerCase()
        ? "A pawn moves."
        : `Move your ${{ K: "king", Q: "queen", R: "rook", B: "bishop", N: "knight", O: "king (castle)" }[expected[0]] || "piece"}.`;
    }
    return expected ? `Play ${expected}.` : puzzle.hint || null;
  }, [hintLevel, expected, puzzle.hint, puzzle.theme]);

  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    if (done) return false;
    const c = new Chess(fen);
    let played;
    try {
      played = c.move({ from: m.from, to: m.to, promotion: m.promotion || "q" });
    } catch {
      return false;
    }
    if (!played) return false;
    if (!matchPuzzleSan(played.san, expected)) {
      playSound("error", settings.sound);
      setMsg("Not it.");
      setDone("fail");
      onFailed();
      return false;
    }
    playSound("success", settings.sound);
    let nextFen = c.fen();
    let nextIdx = idx + 1;
    // Auto-play opponent reply if present
    if (nextIdx < puzzle.solutionSan.length) {
      try {
        const reply = c.move(puzzle.solutionSan[nextIdx]);
        if (reply) {
          nextFen = c.fen();
          nextIdx += 1;
        }
      } catch {
        /* */
      }
    }
    setFen(nextFen);
    setIdx(nextIdx);
    if (nextIdx >= puzzle.solutionSan.length) {
      setMsg("Solved.");
      setDone("ok");
      onSolved();
    } else {
      setMsg("Good. Keep going.");
    }
    return true;
  };

  return (
    <div className="space-y-3">
      {showTheme && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-dim)]">
          <span>
            {puzzle.theme} · {puzzle.rating}
            {puzzle.sideToMove === "b" ? " · Black to move" : " · White to move"}
          </span>
          <button type="button" className="btn btn-ghost !py-1 !text-xs" onClick={reset}>
            <RotateCcw size={12} /> Reset
          </button>
        </div>
      )}
      <div className="max-w-[min(100%,520px)]">
        <ChessBoard
          fen={fen}
          interactive={!done}
          onMove={onMove}
          boardThemeId={settings.boardTheme}
          showLegalMoves={settings.showLegalMoves}
          showCoordinates={settings.coord}
          orientation={puzzle.sideToMove === "b" ? "black" : "white"}
        />
      </div>
      <p
        className={cn(
          "text-sm text-center",
          done === "ok" && "text-emerald-300",
          done === "fail" && "text-rose-300",
          !done && "text-[var(--text-muted)]",
        )}
      >
        {msg}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          className="btn btn-secondary !text-sm"
          disabled={done === "ok" || hintLevel >= 3}
          onClick={() => setHintLevel((h) => Math.min(3, h + 1))}
        >
          <Lightbulb size={14} />
          Hint {hintLevel > 0 ? `(${hintLevel}/3)` : ""}
        </button>
      </div>
      {hintText && <p className="text-xs text-center text-amber-300">{hintText}</p>}
    </div>
  );
}
