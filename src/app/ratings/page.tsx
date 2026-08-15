"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { getRatings, type TcCategory } from "@/lib/chess/rating";
import { useStorageEpoch } from "@/lib/hooks/useClientStorage";
import { loadPuzzleRating } from "@/lib/personal/mistakePuzzles";
import { RatingHistoryChart } from "@/components/profile/RatingHistoryChart";
import { NextLoop } from "@/components/journey/NextLoop";
import { formatRating } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function RatingsPage() {
  const epoch = useStorageEpoch();
  const [chartCat, setChartCat] = useState<TcCategory | "puzzles" | "all">("all");
  const bag = useMemo(() => {
    void epoch;
    return typeof window === "undefined" ? null : getRatings();
  }, [epoch]);
  const puzzle = useMemo(() => {
    void epoch;
    return typeof window === "undefined" ? undefined : loadPuzzleRating();
  }, [epoch]);

  if (!bag) return <p className="text-sm text-[var(--text-dim)]">Loading…</p>;

  const cats = ["bullet", "blitz", "rapid", "classical", "daily", "tactics", "calculation", "endgame"] as const;

  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      <header>
        <h1 className="text-3xl font-semibold">Your ratings</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2">
          Local Glicko-2 on this device. Not FIDE live ratings, not a global 2700chess ticker.
          Provisional when RD is high.
        </p>
      </header>
      <NextLoop />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {cats.map((c) => {
          const r = bag[c];
          if (!r) return null;
          return (
            <button
              key={c}
              type="button"
              className={cn("panel p-3 text-center", chartCat === c && "ring-1 ring-emerald-400/40")}
              onClick={() => setChartCat(c)}
            >
              <div className="text-[10px] uppercase text-[var(--text-dim)]">{c}</div>
              <div className="font-mono text-xl text-emerald-300">{formatRating(r.rating)}</div>
              <div className="text-[10px] text-[var(--text-dim)]">
                RD {r.rd} · peak {formatRating(r.peak)} · {r.games}g
                {r.rd > 110 ? " · provisional" : ""}
              </div>
            </button>
          );
        })}
      </div>
      <RatingHistoryChart bag={bag} puzzle={puzzle} active={chartCat} />
      <div className="flex flex-wrap gap-2">
        <Link href="/play" className="btn btn-primary !text-sm">
          Play rated
        </Link>
        <Link href="/profile" className="btn btn-secondary !text-sm">
          Profile
        </Link>
        <Link href="/leaderboard" className="btn btn-ghost !text-sm">
          Opt-in ladder
        </Link>
      </div>
    </div>
  );
}
