"use client";

import { useEffect, useMemo, useState } from "react";
import { GradeGlyph } from "./FrogCoach";
import { gradeLabel, gradeTone } from "@/lib/review/classify";
import { explainMove } from "@/lib/review/explainMove";
import { addRetry } from "@/lib/training/retryQueue";
import type { GameReviewResult, ReviewMove } from "@/lib/review/types";
import { CoachPanel } from "./CoachPanel";
import { cn } from "@/lib/utils";

const BAD_GRADES = new Set(["clown", "miss", "mistake", "bad", "strange", "inaccuracy"]);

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
  const [filter, setFilter] = useState<"all" | "mistakes" | "best">("all");
  const [explainOpen, setExplainOpen] = useState(true);
  const [explorer, setExplorer] = useState<{
    moves: { san: string; games: number; white: number; draws: number; black: number }[];
    opening?: { name?: string; eco?: string } | null;
  } | null>(null);
  const [explorerLoading, setExplorerLoading] = useState(false);
  const current: ReviewMove | null =
    cursor > 0 ? result.moves[cursor - 1] ?? null : null;
  const historySans = result.moves.map((m) => m.san);
  const lesson = current ? explainMove(current, historySans) : null;

  const fenForExplorer = current?.fenAfter || result.moves[0]?.fenBefore || "";

  useEffect(() => {
    if (!fenForExplorer) return;
    let cancelled = false;
    setExplorerLoading(true);
    void fetch(
      `/api/explorer/opening?fen=${encodeURIComponent(fenForExplorer)}&source=lichess&speeds=blitz,rapid`,
    )
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setExplorer({
          moves: (d.moves || []).slice(0, 6),
          opening: d.opening,
        });
      })
      .catch(() => {
        if (!cancelled) setExplorer(null);
      })
      .finally(() => {
        if (!cancelled) setExplorerLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fenForExplorer]);

  const visible = useMemo(() => {
    return result.moves
      .map((m, i) => ({ m, i }))
      .filter(({ m }) => {
        if (filter === "mistakes") return BAD_GRADES.has(m.grade);
        if (filter === "best")
          return m.grade === "sigma" || m.grade === "awesome" || m.grade === "best";
        return true;
      });
  }, [result.moves, filter]);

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
          {explainOpen && lesson && (
            <div className="space-y-1.5 text-xs text-[var(--text-muted)] leading-relaxed">
              <p>{current.comment}</p>
              <p>{lesson.whatChanged}</p>
              <p>{lesson.why}</p>
              <p>{lesson.threat}</p>
              <p>{lesson.alternative}</p>
              <p>{lesson.tactic}</p>
              <p>{lesson.strategy}</p>
              <p className="text-amber-200/90">{lesson.lesson}</p>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={cn("btn !py-1.5 !text-xs", showBest ? "btn-primary" : "btn-secondary")}
              onClick={onShowBest}
            >
              {showBest ? "Hide" : "Show"} best arrow
              {current.bestMoveSan ? ` (${current.bestMoveSan})` : ""}
            </button>
            <button
              type="button"
              className="btn btn-ghost !py-1.5 !text-xs"
              onClick={() => setExplainOpen((v) => !v)}
            >
              {explainOpen ? "Hide note" : "Explain"}
            </button>
            {current.bestMoveSan && current.bestMoveSan !== current.san && (
              <button
                type="button"
                className="btn btn-ghost !py-1.5 !text-xs"
                onClick={() => {
                  addRetry({
                    fen: current.fenBefore,
                    expectedSan: current.bestMoveSan!,
                    playedSan: current.san,
                    grade: current.grade,
                    lesson: lesson?.lesson || `Find better than ${current.san}`,
                    sourceGame: result.id,
                  });
                }}
              >
                Save as retry
              </button>
            )}
          </div>
          <CoachPanel move={current} historySans={historySans} />
          {current.pv.length > 0 && (
            <div className="text-[11px] font-mono text-[var(--text-dim)] break-all">
              Engine line (Multi-PV): {current.pv.slice(0, 12).join(" ")}
              {current.bestMoveSan ? ` · alt ${current.bestMoveSan}` : ""}
            </div>
          )}
          {current.timeSpentMs != null && current.timeSpentMs > 0 && (
            <div className="text-[11px] text-[var(--text-dim)]">
              Time on this move: {Math.round(current.timeSpentMs / 100) / 10}s
            </div>
          )}

          {/* Inline opening explorer — same brain as /explore */}
          <div className="rounded-lg border border-white/10 bg-black/20 p-2.5 space-y-1.5">
            <div className="text-[10px] uppercase tracking-wider text-[var(--text-dim)]">
              What players play here
              {explorerLoading ? " · …" : ""}
              {explorer?.opening?.name ? ` · ${explorer.opening.eco || ""} ${explorer.opening.name}` : ""}
            </div>
            {explorer?.moves?.length ? (
              <div className="space-y-1">
                {explorer.moves.map((m) => {
                  const g = m.games || m.white + m.draws + m.black;
                  const wp = g ? Math.round((m.white / g) * 100) : 0;
                  return (
                    <div
                      key={m.san}
                      className="flex items-center gap-2 text-[11px] font-mono"
                    >
                      <span className="text-white w-10">{m.san}</span>
                      <div className="flex-1 h-1 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500/80"
                          style={{ width: `${wp}%` }}
                        />
                      </div>
                      <span className="text-[var(--text-dim)] w-16 text-right">
                        {g.toLocaleString()} · {wp}%W
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              !explorerLoading && (
                <p className="text-[11px] text-[var(--text-dim)]">
                  No explorer data for this position.
                </p>
              )
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-white/[0.07] bg-[#0f1318] p-4 text-xs text-[var(--text-muted)]">
          Step through the game to see move-by-move evaluation, best moves, and green arrows.
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["all", "All moves"],
            ["mistakes", "Mistakes only"],
            ["best", "Best finds"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={cn("chip !text-xs", filter === id && "chip-active")}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-white/[0.07] bg-[#0f1318] overflow-hidden">
        <div className="px-3 py-2 text-[10px] uppercase tracking-wider text-[var(--text-dim)] border-b border-white/[0.05]">
          Move list · eval · {visible.length}
        </div>
        <div className="max-h-[340px] overflow-y-auto divide-y divide-white/[0.04]">
          {visible.length === 0 && (
            <p className="p-3 text-xs text-[var(--text-dim)]">No moves in this filter.</p>
          )}
          {visible.map(({ m, i }) => {
            const active = cursor === i + 1;
            const tone = gradeTone(m.grade);
            return (
              <button
                key={i}
                type="button"
                onClick={() => onCursor(i + 1)}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-white/[0.03] transition-colors",
                  active && "bg-white/[0.08]",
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
