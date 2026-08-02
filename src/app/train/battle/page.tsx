"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import { Swords, Trophy, Zap } from "lucide-react";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { playSound, soundFromSan } from "@/lib/chess/sound";
import { useSettings } from "@/lib/hooks/useSettings";
import { PUZZLES, matchPuzzleSan, randomPuzzle, type Puzzle } from "@/lib/puzzles";
import { trackPuzzle } from "@/lib/engagement";
import { bumpStats } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Phase = "setup" | "countdown" | "fighting" | "done";

function solveStep(
  fen: string,
  p: Puzzle,
  solIdx: number,
  m: { from: string; to: string; promotion?: string },
  sound: boolean,
): { ok: false } | { ok: true; fen: string; solIdx: number; done: boolean } {
  if (solIdx >= p.solutionSan.length) return { ok: false };
  const c = new Chess(fen);
  let moved;
  try {
    moved = c.move({
      from: m.from,
      to: m.to,
      promotion: (m.promotion as "q" | "r" | "b" | "n") || "q",
    });
  } catch {
    return { ok: false };
  }
  if (!moved) return { ok: false };
  if (!matchPuzzleSan(moved.san, p.solutionSan[solIdx])) return { ok: false };
  soundFromSan(moved.san, sound);
  let nextIdx = solIdx + 1;
  let nextFen = c.fen();
  if (nextIdx < p.solutionSan.length) {
    try {
      const reply = c.move(p.solutionSan[nextIdx]);
      if (reply) {
        soundFromSan(reply.san, sound);
        nextFen = c.fen();
        nextIdx += 1;
      }
    } catch {
      return { ok: true, fen: nextFen, solIdx: nextIdx, done: true };
    }
  }
  return { ok: true, fen: nextFen, solIdx: nextIdx, done: nextIdx >= p.solutionSan.length };
}

export default function PuzzleBattlePage() {
  const { settings } = useSettings();
  const [p1, setP1] = useState(settings.displayName || "Player 1");
  const [p2, setP2] = useState("Player 2");
  const [duration, setDuration] = useState(90);
  const [phase, setPhase] = useState<Phase>("setup");
  const [left, setLeft] = useState(90);
  const [count, setCount] = useState(3);

  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [p1Puzzle, setP1Puzzle] = useState<Puzzle>(PUZZLES[0]);
  const [p2Puzzle, setP2Puzzle] = useState<Puzzle>(PUZZLES[1] || PUZZLES[0]);
  const [p1Fen, setP1Fen] = useState(PUZZLES[0].fen);
  const [p2Fen, setP2Fen] = useState((PUZZLES[1] || PUZZLES[0]).fen);
  const [p1Sol, setP1Sol] = useState(0);
  const [p2Sol, setP2Sol] = useState(0);
  const [activeSide, setActiveSide] = useState<"p1" | "p2">("p1");

  const p1ScoreRef = useRef(0);
  const p2ScoreRef = useRef(0);
  const endedRef = useRef(false);

  const nextPuzzle = useCallback(() => {
    const p = randomPuzzle();
    return p;
  }, []);

  const start = () => {
    endedRef.current = false;
    p1ScoreRef.current = 0;
    p2ScoreRef.current = 0;
    setP1Score(0);
    setP2Score(0);
    const a = randomPuzzle();
    const b = randomPuzzle();
    setP1Puzzle(a);
    setP2Puzzle(b);
    setP1Fen(a.fen);
    setP2Fen(b.fen);
    setP1Sol(0);
    setP2Sol(0);
    setLeft(duration);
    setCount(3);
    setPhase("countdown");
    setActiveSide("p1");
  };

  useEffect(() => {
    if (phase !== "countdown") return;
    if (count <= 0) {
      setPhase("fighting");
      return;
    }
    const t = window.setTimeout(() => setCount((c) => c - 1), 700);
    return () => window.clearTimeout(t);
  }, [phase, count]);

  useEffect(() => {
    if (phase !== "fighting") return;
    endedRef.current = false;
    const started = Date.now();
    const total = duration * 1000;
    const id = window.setInterval(() => {
      const rem = Math.max(0, Math.ceil((total - (Date.now() - started)) / 1000));
      setLeft(rem);
      if (rem <= 0 && !endedRef.current) {
        endedRef.current = true;
        setPhase("done");
        playSound("gameEnd", settings.sound);
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, duration, settings.sound]);

  const onMoveP1 = (m: { from: string; to: string; promotion?: string }) => {
    if (phase !== "fighting") return false;
    const r = solveStep(p1Fen, p1Puzzle, p1Sol, m, settings.sound);
    if (!r.ok) {
      playSound("error", settings.sound);
      const p = nextPuzzle();
      setP1Puzzle(p);
      setP1Fen(p.fen);
      setP1Sol(0);
      return false;
    }
    setP1Fen(r.fen);
    setP1Sol(r.solIdx);
    if (r.done) {
      setP1Score((s) => {
        const ns = s + 1;
        p1ScoreRef.current = ns;
        return ns;
      });
      try {
        trackPuzzle();
        bumpStats({ puzzlesSolved: 1 });
      } catch {
        /* */
      }
      playSound("success", settings.sound);
      const p = nextPuzzle();
      setP1Puzzle(p);
      setP1Fen(p.fen);
      setP1Sol(0);
    }
    return true;
  };

  const onMoveP2 = (m: { from: string; to: string; promotion?: string }) => {
    if (phase !== "fighting") return false;
    const r = solveStep(p2Fen, p2Puzzle, p2Sol, m, settings.sound);
    if (!r.ok) {
      playSound("error", settings.sound);
      const p = nextPuzzle();
      setP2Puzzle(p);
      setP2Fen(p.fen);
      setP2Sol(0);
      return false;
    }
    setP2Fen(r.fen);
    setP2Sol(r.solIdx);
    if (r.done) {
      setP2Score((s) => {
        const ns = s + 1;
        p2ScoreRef.current = ns;
        return ns;
      });
      playSound("success", settings.sound);
      const p = nextPuzzle();
      setP2Puzzle(p);
      setP2Fen(p.fen);
      setP2Sol(0);
    }
    return true;
  };

  const winner =
    p1Score > p2Score ? p1 : p2Score > p1Score ? p2 : "Draw";

  return (
    <div className="space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="section-title">Compete</div>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
            <Swords className="text-rose-400" />
            Puzzle Battle
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-xl">
            Hot-seat 1v1 race — same clock, separate boards. Pass the device or play side-by-side on
            one screen (click a board to focus).
          </p>
        </div>
        <Link href="/train" className="btn btn-secondary !text-sm">
          Back to Train
        </Link>
      </div>

      {phase === "setup" && (
        <div className="panel p-5 max-w-lg space-y-4">
          <label className="block space-y-1">
            <span className="text-xs text-[var(--text-dim)]">Player 1</span>
            <input className="input" value={p1} onChange={(e) => setP1(e.target.value)} />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-[var(--text-dim)]">Player 2</span>
            <input className="input" value={p2} onChange={(e) => setP2(e.target.value)} />
          </label>
          <div>
            <div className="section-title mb-2">Duration</div>
            <div className="flex flex-wrap gap-2">
              {[60, 90, 120].map((d) => (
                <button
                  key={d}
                  type="button"
                  className={cn("chip", duration === d && "chip-active")}
                  onClick={() => setDuration(d)}
                >
                  {d}s
                </button>
              ))}
            </div>
          </div>
          <button type="button" className="btn btn-primary w-full" onClick={start}>
            <Zap size={16} /> Start battle
          </button>
        </div>
      )}

      {phase === "countdown" && (
        <div className="min-h-[40vh] grid place-items-center">
          <div className="text-7xl font-bold text-amber-300 tabular-nums">
            {count > 0 ? count : "GO"}
          </div>
        </div>
      )}

      {(phase === "fighting" || phase === "done") && (
        <>
          <div className="flex flex-wrap items-center justify-center gap-4 text-center">
            <div className="panel px-5 py-3 min-w-[120px]">
              <div className="text-xs text-[var(--text-dim)]">{p1}</div>
              <div className="text-3xl font-mono text-emerald-400">{p1Score}</div>
            </div>
            <div className="text-2xl font-mono text-amber-300 tabular-nums">{left}s</div>
            <div className="panel px-5 py-3 min-w-[120px]">
              <div className="text-xs text-[var(--text-dim)]">{p2}</div>
              <div className="text-3xl font-mono text-sky-400">{p2Score}</div>
            </div>
          </div>

          {phase === "done" && (
            <div className="panel p-5 text-center space-y-2 max-w-md mx-auto">
              <Trophy className="mx-auto text-amber-400" size={32} />
              <div className="text-xl font-semibold">
                {winner === "Draw" ? "It's a draw!" : `${winner} wins!`}
              </div>
              <p className="text-sm text-[var(--text-muted)]">
                {p1} {p1Score} — {p2Score} {p2}
              </p>
              <button type="button" className="btn btn-primary" onClick={start}>
                Rematch
              </button>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-6">
            <div
              className={cn(
                "space-y-2 rounded-2xl p-2 border transition-colors",
                activeSide === "p1" ? "border-emerald-500/40 bg-emerald-500/5" : "border-transparent",
              )}
              onClick={() => setActiveSide("p1")}
            >
              <div className="text-sm font-semibold text-emerald-300 px-1">{p1}</div>
              <div className="max-w-[min(100%,480px)]">
                <ChessBoard
                  fen={p1Fen}
                  interactive={phase === "fighting"}
                  onMove={onMoveP1}
                  boardThemeId={settings.boardTheme}
                  showLegalMoves={settings.showLegalMoves}
                  showCoordinates={settings.coord}
                />
              </div>
            </div>
            <div
              className={cn(
                "space-y-2 rounded-2xl p-2 border transition-colors",
                activeSide === "p2" ? "border-sky-500/40 bg-sky-500/5" : "border-transparent",
              )}
              onClick={() => setActiveSide("p2")}
            >
              <div className="text-sm font-semibold text-sky-300 px-1">{p2}</div>
              <div className="max-w-[min(100%,480px)]">
                <ChessBoard
                  fen={p2Fen}
                  interactive={phase === "fighting"}
                  onMove={onMoveP2}
                  boardThemeId={settings.boardTheme}
                  showLegalMoves={settings.showLegalMoves}
                  showCoordinates={settings.coord}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
