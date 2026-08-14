"use client";

import { GradeGlyph } from "./FrogCoach";
import { KnightMark } from "@/components/chess/ChessPiece";
import { gradeLabel, REPORT_COUNTERS } from "@/lib/review/classify";
import type { GameReviewResult, SigmaGrade } from "@/lib/review/types";
import { cn } from "@/lib/utils";

export function ReportTab({
  result,
  onStartReview,
}: {
  result: GameReviewResult;
  onStartReview: () => void;
}) {
  return (
    <div className="space-y-4 text-sm">
      {/* Players + accuracy */}
      <div className="grid grid-cols-2 gap-3">
        <PlayerCard side="White" p={result.white} accent="border-white/20" />
        <PlayerCard side="Black" p={result.black} accent="border-white/10" />
      </div>

      {/* Result + opening */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-dim)]">
        <span>
          Result <strong className="text-white font-mono">{result.result}</strong>
        </span>
        <span className="truncate max-w-[60%]" title={result.openingName}>
          {result.eco ? `${result.eco} · ` : ""}
          {result.openingName}
        </span>
      </div>

      {/* Grade counters */}
      <div className="rounded-xl border border-white/[0.07] bg-[#0f1318] p-3 space-y-2">
        <div className="text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-semibold">
          Move quality
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
          {REPORT_COUNTERS.map((g) => (
            <div key={g} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <GradeGlyph grade={g} size={22} />
                <span className="text-xs text-[var(--text-muted)] truncate">
                  {gradeLabel(g)}
                </span>
              </div>
              <div className="flex gap-3 font-mono text-xs tabular-nums">
                <span className="text-white w-4 text-right">
                  {result.white.counts[g as SigmaGrade] ?? 0}
                </span>
                <span className="text-[var(--text-dim)] w-4 text-right">
                  {result.black.counts[g as SigmaGrade] ?? 0}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-3 text-[10px] text-[var(--text-dim)] pt-1">
          <span className="w-4 text-right">W</span>
          <span className="w-4 text-right">B</span>
        </div>
      </div>

      {/* Game rating */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#0f1318] border border-white/[0.06] p-3 text-center">
          <div className="text-[10px] uppercase text-[var(--text-dim)]">Game rating</div>
          <div className="text-2xl font-semibold font-mono text-emerald-400">
            {result.white.gameRating}
          </div>
        </div>
        <div className="rounded-xl bg-[#0f1318] border border-white/[0.06] p-3 text-center">
          <div className="text-[10px] uppercase text-[var(--text-dim)]">Game rating</div>
          <div className="text-2xl font-semibold font-mono text-emerald-400">
            {result.black.gameRating}
          </div>
        </div>
      </div>

      {/* Phase bars */}
      <div className="space-y-2">
        <div className="text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-semibold">
          Phase performance
        </div>
        <PhaseRow label="Opening" w={result.white.opening.accuracy} b={result.black.opening.accuracy} />
        <PhaseRow
          label="Middlegame"
          w={result.white.middlegame.accuracy}
          b={result.black.middlegame.accuracy}
        />
        <PhaseRow label="Endgame" w={result.white.endgame.accuracy} b={result.black.endgame.accuracy} />
      </div>

      {/* Critical moments — competitor parity */}
      {(() => {
        const critical = result.moves
          .filter(
            (m) =>
              m.grade === "clown" ||
              m.grade === "miss" ||
              m.grade === "mistake" ||
              m.grade === "sigma" ||
              m.grade === "awesome",
          )
          .slice(0, 5);
        if (!critical.length) return null;
        return (
          <div className="rounded-xl border border-white/[0.07] bg-[#0f1318] p-3 space-y-2">
            <div className="text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-semibold">
              Critical moments
            </div>
            <ul className="space-y-1">
              {critical.map((m) => (
                <li
                  key={m.ply}
                  className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]"
                >
                  <GradeGlyph grade={m.grade} size={18} />
                  <span className="text-white">
                    {Math.floor(m.ply / 2) + 1}
                    {m.color === "w" ? "." : "..."} {m.san}
                  </span>
                  <span className="truncate">{gradeLabel(m.grade)}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })()}

      {/* Coach */}
      <div className="rounded-xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-transparent p-4 flex gap-3">
        <KnightMark className="w-16 h-16 shrink-0 !rounded-xl" />
        <div className="min-w-0 space-y-1.5">
          <div className="font-semibold text-emerald-200">Coach Review</div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            {result.coachSummary}
          </p>
          <ul className="text-[11px] text-[var(--text-dim)] space-y-0.5">
            {result.coachBullets.slice(0, 3).map((b) => (
              <li key={b}>• {b}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <button type="button" className="btn btn-primary w-full" onClick={onStartReview}>
          Start review
        </button>
        <button
          type="button"
          className="btn btn-secondary w-full"
          onClick={onStartReview}
        >
          Learn from your mistakes
        </button>
      </div>

      <p className="text-[10px] text-center text-[var(--text-dim)]">
        {result.analyzedDepth
          ? `Deep analysis · strength ${result.analyzedDepth}`
          : "Quick analysis complete"}
      </p>
    </div>
  );
}

function PlayerCard({
  side,
  p,
  accent,
}: {
  side: string;
  p: GameReviewResult["white"];
  accent: string;
}) {
  return (
    <div className={cn("rounded-xl border bg-[#0f1318] p-3 space-y-1", accent)}>
      <div className="text-[10px] uppercase text-[var(--text-dim)]">{side}</div>
      <div className="font-semibold truncate">{p.name}</div>
      <div className="text-xs text-[var(--text-dim)]">
        {p.rating != null ? p.rating : "—"} Elo
      </div>
      <div className="text-3xl font-bold font-mono text-white tracking-tight">
        {p.accuracy}
        <span className="text-base text-[var(--text-dim)]">%</span>
      </div>
      <div className="text-[10px] text-[var(--text-dim)]">Accuracy</div>
    </div>
  );
}

function PhaseRow({ label, w, b }: { label: string; w: number; b: number }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
        <span>{label}</span>
        <span className="font-mono">
          {w.toFixed(0)}% · {b.toFixed(0)}%
        </span>
      </div>
      <div className="flex gap-1 h-1.5">
        <div className="flex-1 rounded-full bg-white/5 overflow-hidden">
          <div
            className="h-full bg-emerald-500/80 rounded-full"
            style={{ width: `${Math.min(100, w)}%` }}
          />
        </div>
        <div className="flex-1 rounded-full bg-white/5 overflow-hidden">
          <div
            className="h-full bg-sky-500/70 rounded-full"
            style={{ width: `${Math.min(100, b)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
