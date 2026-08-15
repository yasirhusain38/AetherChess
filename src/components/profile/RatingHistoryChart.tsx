"use client";

import { useMemo } from "react";
import type { RatingsBag, TcCategory } from "@/lib/chess/rating";
import type { PuzzleRatingState } from "@/lib/personal/mistakePuzzles";
import { cn } from "@/lib/utils";

const COLORS: Record<string, string> = {
  bullet: "#f59e0b",
  blitz: "#34d399",
  rapid: "#60a5fa",
  classical: "#a78bfa",
  daily: "#f472b6",
  tactics: "#fb923c",
  calculation: "#22d3ee",
  endgame: "#c084fc",
  puzzles: "#fb7185",
};

export function RatingHistoryChart({
  bag,
  puzzle,
  active,
}: {
  bag: RatingsBag;
  puzzle?: PuzzleRatingState;
  active: TcCategory | "puzzles" | "all";
}) {
  const series = useMemo(() => {
    const rows = [...(bag.history || [])].sort((a, b) => a.at - b.at);
    const puzzleRows = (puzzle?.history || [])
      .slice()
      .reverse()
      .map((h) => ({ at: h.at, category: "puzzles" as const, rating: h.rating }));
    const merged =
      active === "all"
        ? [
            ...rows.map((r) => ({ at: r.at, category: r.category, rating: r.rating })),
            ...puzzleRows,
          ].sort((a, b) => a.at - b.at)
        : active === "puzzles"
          ? puzzleRows
          : rows
              .filter((r) => r.category === active)
              .map((r) => ({ at: r.at, category: r.category, rating: r.rating }));
    return merged.slice(-40);
  }, [bag.history, puzzle, active]);

  if (series.length < 2) {
    return (
      <p className="text-sm text-[var(--text-dim)] py-6 text-center">
        Play rated games or puzzles — this graph fills automatically.
      </p>
    );
  }

  const min = Math.min(...series.map((s) => s.rating)) - 20;
  const max = Math.max(...series.map((s) => s.rating)) + 20;
  const w = 640;
  const h = 160;
  const pad = 8;
  const pts = series.map((s, i) => {
    const x = pad + (i / Math.max(1, series.length - 1)) * (w - pad * 2);
    const y = h - pad - ((s.rating - min) / Math.max(1, max - min)) * (h - pad * 2);
    return { x, y, ...s };
  });
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-40" role="img" aria-label="Rating over time">
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="rgba(255,255,255,0.1)" />
        <path d={d} fill="none" stroke="#81b64c" strokeWidth="2.5" />
        {pts.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={3}
            fill={COLORS[p.category] || "#81b64c"}
          >
            <title>
              {p.category} {p.rating}
            </title>
          </circle>
        ))}
      </svg>
      <div className="flex flex-wrap gap-3 text-[10px] text-[var(--text-dim)]">
        {Object.entries(COLORS).map(([k, c]) => (
          <span key={k} className={cn("inline-flex items-center gap-1")}>
            <span className="h-2 w-2 rounded-full" style={{ background: c }} />
            {k}
          </span>
        ))}
      </div>
    </div>
  );
}
