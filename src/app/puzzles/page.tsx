"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Flame, GraduationCap, Lightbulb, Target, Timer, Zap } from "lucide-react";
import { PuzzlePlayer } from "@/components/puzzles/PuzzlePlayer";
import { PUZZLES, type Puzzle } from "@/lib/puzzles";
import { loadPuzzleRating } from "@/lib/personal/mistakePuzzles";
import { schedulePuzzle } from "@/lib/puzzles/spaced";
import { emitRewardToast } from "@/components/growth/ToastReward";
import { bumpStats } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { lsGet, lsSet } from "@/lib/storage/scope";

// Client page — metadata lives in layout.tsx

type Tab = "daily" | "practice" | "streak";

export default function PuzzlesPage() {
  const [tab, setTab] = useState<Tab>("daily");
  const [daily, setDaily] = useState<Puzzle | null>(null);
  const [practice, setPractice] = useState<Puzzle>(PUZZLES[0]);
  const [streakPz, setStreakPz] = useState<Puzzle>(PUZZLES[0]);
  const [source, setSource] = useState("local");
  const [loading, setLoading] = useState(true);
  const [dailyDone, setDailyDone] = useState<null | "ok" | "fail">(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [rating, setRating] = useState(1200);

  useEffect(() => {
    setRating(loadPuzzleRating().rating);
    try {
      setBestStreak(Number(lsGet("aether.puzzleStreakBest") || 0));
    } catch {
      /* */
    }
    void fetch("/api/puzzles/daily")
      .then((r) => r.json())
      .then((d) => {
        if (d.puzzle) setDaily(d.puzzle);
        if (d.source) setSource(d.source);
      })
      .finally(() => setLoading(false));
    void nextPractice();
    void nextStreak();
  }, []);

  const nextPractice = async () => {
    const r = await fetch("/api/puzzles/next");
    const d = await r.json();
    if (d.puzzle) setPractice(d.puzzle);
  };

  const nextStreak = async () => {
    const r = await fetch("/api/puzzles/next");
    const d = await r.json();
    if (d.puzzle) setStreakPz(d.puzzle);
  };

  const onSolved = useCallback(
    (id: string, mode: Tab) => {
      schedulePuzzle(id, 5);
      bumpStats({ puzzlesSolved: 1 });
      emitRewardToast({ gain: 8, reason: "Puzzle solved" });
      setRating(loadPuzzleRating().rating);
      if (mode === "daily") setDailyDone("ok");
      if (mode === "streak") {
        setStreak((s) => {
          const n = s + 1;
          setBestStreak((b) => {
            const nb = Math.max(b, n);
            lsSet("aether.puzzleStreakBest", String(nb));
            return nb;
          });
          return n;
        });
        void nextStreak();
      }
      if (mode === "practice") void nextPractice();
    },
    [],
  );

  const onFailed = useCallback((id: string, mode: Tab) => {
    schedulePuzzle(id, 0);
    if (mode === "daily") setDailyDone("fail");
    if (mode === "streak") {
      setStreak(0);
      void nextStreak();
    }
  }, []);

  const current = tab === "daily" ? daily : tab === "practice" ? practice : streakPz;

  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      <div>
        <div className="section-title">Tactics</div>
        <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
          <GraduationCap className="text-emerald-400" />
          Puzzles
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Daily challenge, rated practice from a live master-game feed, and streak mode.
          Failed puzzles return via spaced repetition. Free forever.
        </p>
        <p className="text-xs text-[var(--text-dim)] mt-1">
          Puzzle rating {rating} · feed {source}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["daily", "Daily", Target],
            ["practice", "Practice", Lightbulb],
            ["streak", "Streak", Flame],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            className={cn("chip", tab === id && "chip-active")}
            onClick={() => setTab(id)}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
        <Link href="/train?mode=storm" className="chip">
          <Timer size={14} /> Storm
        </Link>
        <Link href="/train?mode=rush" className="chip">
          <Zap size={14} /> Rush / Racer
        </Link>
        <Link href="/train/retry" className="chip">
          Retry mistakes
        </Link>
        <Link href="/train/battle" className="chip">
          Battle
        </Link>
        <Link href="/train?mode=mine" className="chip">
          From your games
        </Link>
      </div>

      {tab === "streak" && (
        <div className="panel p-3 text-center">
          <div className="text-[10px] uppercase text-[var(--text-dim)]">Current streak</div>
          <div className="text-3xl font-mono text-amber-300">{streak}</div>
          <div className="text-xs text-[var(--text-dim)]">Best {bestStreak}</div>
        </div>
      )}

      {loading && tab === "daily" && (
        <p className="text-sm text-[var(--text-dim)]">Loading today’s puzzle…</p>
      )}

      {current && (
        <div className="panel p-4">
          <PuzzlePlayer
            key={`${tab}-${current.id}`}
            puzzle={current}
            onSolved={() => onSolved(current.id, tab)}
            onFailed={() => onFailed(current.id, tab)}
          />
          {tab === "daily" && dailyDone === "ok" && (
            <p className="text-sm text-emerald-300 text-center mt-3">Daily complete. Come back tomorrow.</p>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Link href="/learn/endgames" className="btn btn-secondary !text-sm">
          Endgame trainer
        </Link>
        <Link href="/train" className="btn btn-ghost !text-sm">
          Coach plan
        </Link>
      </div>
    </div>
  );
}
