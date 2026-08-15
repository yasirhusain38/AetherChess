"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import { RotateCcw, Target } from "lucide-react";
import { LazyChessBoard as ChessBoard } from "@/components/chess/lazyBoard";
import { matchPuzzleSan } from "@/lib/puzzles";
import { listRetryQueue, markRetry, type RetryItem } from "@/lib/training/retryQueue";
import { useSettings } from "@/lib/hooks/useSettings";
import { playSound } from "@/lib/chess/sound";

export default function RetryMistakesPage() {
  const { settings } = useSettings();
  const [tick, setTick] = useState(0);
  const queue = useMemo(() => {
    void tick;
    return listRetryQueue();
  }, [tick]);
  const open = queue.filter((q) => !q.solved);
  const [idx, setIdx] = useState(0);
  const item: RetryItem | undefined = open[idx % Math.max(1, open.length)];
  const [msg, setMsg] = useState("Your move — find something better than last time.");
  const [revealed, setRevealed] = useState(false);

  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    if (!item || revealed) return false;
    const c = new Chess(item.fen);
    let played;
    try {
      played = c.move({ from: m.from, to: m.to, promotion: m.promotion || "q" });
    } catch {
      return false;
    }
    if (!played) return false;
    if (matchPuzzleSan(played.san, item.expectedSan)) {
      playSound("success", settings.sound);
      setMsg(`Correct. ${item.expectedSan} was the stored engine move. You had played ${item.playedSan}.`);
      markRetry(item.id, true);
      setRevealed(true);
      setTick((t) => t + 1);
    } else {
      playSound("error", settings.sound);
      setMsg(`Not the stored best move. You played ${played.san}. Try again — answer is not shown yet.`);
    }
    return true;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 page-enter">
      <div>
        <Link href="/train" className="text-xs text-amber-400 hover:underline">
          ← Train
        </Link>
        <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
          <Target className="text-emerald-400" />
          Retry your mistakes
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Positions harvested from Game Review. Find the better move. The answer stays hidden until
          you hit it or skip.
        </p>
      </div>

      {open.length === 0 && (
        <div className="panel p-6 space-y-3">
          <p className="text-sm text-[var(--text-muted)]">
            Queue empty. Run a Game Review — clown/mistake/miss moves with a stored best move become
            exercises.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/review" className="btn btn-primary !text-sm">
              Open Game Review
            </Link>
            <Link href="/journey" className="btn btn-ghost !text-sm">
              Journey
            </Link>
          </div>
        </div>
      )}

      {item && open.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs text-[var(--text-dim)]">
            {open.length} unsolved · you previously played {item.playedSan} ({item.grade})
          </p>
          <div className="max-w-[min(100%,520px)]">
            <ChessBoard
              fen={item.fen}
              interactive={!revealed}
              onMove={onMove}
              boardThemeId={settings.boardTheme}
              showLegalMoves={settings.showLegalMoves}
              showCoordinates={settings.coord}
              orientation={item.fen.includes(" b ") ? "black" : "white"}
            />
          </div>
          <p className="text-sm text-[var(--text-muted)]">{msg}</p>
          <p className="text-xs text-amber-300">{item.lesson}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-secondary !text-sm"
              onClick={() => {
                setMsg(`Engine move was ${item.expectedSan}. Lesson saved.`);
                setRevealed(true);
              }}
            >
              I give up — show best
            </button>
            <button
              type="button"
              className="btn btn-ghost !text-sm"
              onClick={() => {
                setIdx((i) => i + 1);
                setRevealed(false);
                setMsg("Your move — find something better than last time.");
              }}
            >
              Next
            </button>
            <button
              type="button"
              className="btn btn-ghost !text-sm"
              onClick={() => {
                setRevealed(false);
                setMsg("Again.");
              }}
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
