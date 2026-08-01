"use client";

import { GradeGlyph } from "./FrogCoach";
import { gradeLabel, gradeTone } from "@/lib/review/classify";
import type { GameReviewResult, ReviewMove } from "@/lib/review/types";
import { cn } from "@/lib/utils";

export function AnalysisTab({
  result,
  cursor,
  onCursor,
  onShowBest,
  showBest,
}: {
  result: GameReviewResult;
  cursor: number;
  onCursor: (n: number) => void;
  onShowBest: () => void;
  showBest: boolean;
}) {
  const current: ReviewMove | null =
    cursor > 0 ? result.moves[cursor - 1] ?? null : null;

  return (
    <div className="space-y-3">
      {current ? (
        <div className="rounded-xl border border-white/[0.07] bg-[#0f1318] p-3 space-y-2">
          <div className="flex items-center gap-2">
            <GradeGlyph grade={current.grade} size={32} />
            <div>
              <div className="font-semibold flex items-center gap-2">
                <span className="font-mono text-lg">{current.san}</span>
                <span className={cn("text-xs", gradeTone(current.grade).text)}>
                  {gradeLabel(current.grade)}
                </span>
              </div>
              <div className="text-[11px] text-[var(--text-dim)] font-mono">
                eval {(current.evalCp / 100).toFixed(2)} · loss {current.cpl}cp
              </div>
            </div>
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            {current.comment}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={cn("btn !py-1.5 !text-xs", showBest ? "btn-primary" : "btn-secondary")}
              onClick={onShowBest}
            >
              See best move
              {current.bestMoveSan ? ` (${current.bestMoveSan})` : ""}
            </button>
            <button type="button" className="btn btn-ghost !py-1.5 !text-xs">
              Explain
            </button>
          </div>
          {current.pv.length > 0 && (
            <div className="text-[11px] font-mono text-[var(--text-dim)] break-all">
              PV: {current.pv.join(" ")}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-white/[0.07] bg-[#0f1318] p-4 text-xs text-[var(--text-muted)]">
          Step through the game to see move-by-move evaluation, best moves, and green arrows.
        </div>
      )}

      <div className="rounded-xl border border-white/[0.07] bg-[#0f1318] overflow-hidden">
        <div className="px-3 py-2 text-[10px] uppercase tracking-wider text-[var(--text-dim)] border-b border-white/[0.05]">
          Move list · eval
        </div>
        <div className="max-h-[340px] overflow-y-auto divide-y divide-white/[0.04]">
          {result.moves.map((m, i) => {
            const active = cursor === i + 1;
            const tone = gradeTone(m.grade);
            return (
              <button
                key={i}
                type="button"
                onClick={() => onCursor(i + 1)}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-white/[0.03] transition-colors",
                  active && "bg-white/[0.06]",
                )}
              >
                <span className="text-[10px] text-[var(--text-dim)] font-mono w-6">
                  {Math.floor(i / 2) + 1}
                  {m.color === "w" ? "." : "..."}
                </span>
                <GradeGlyph grade={m.grade} size={18} />
                <span className={cn("font-mono text-sm flex-1", tone.text)}>{m.san}</span>
                <span className="font-mono text-[11px] text-[var(--text-dim)]">
                  {m.evalCp >= 0 ? "+" : ""}
                  {(m.evalCp / 100).toFixed(2)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
