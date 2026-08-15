"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Copy,
  Check,
  Loader2,
  Rocket,
  Share2,
  Target,
  Zap,
  ChevronRight,
} from "lucide-react";
import { GradeGlyph } from "@/components/review/FrogCoach";
import { gradeLabel } from "@/lib/review/classify";
import type { GameReviewResult, ReviewMove, SigmaGrade } from "@/lib/review/types";
import { openingFromSans } from "@/lib/chess/openingName";
import { cn } from "@/lib/utils";
import { NextLoop } from "@/components/journey/NextLoop";

/**
 * Instant high-quality review panel after a game ends.
 * Competitors (Chess.com / Lichess / Chessigma): accuracy + key moments + full report CTA.
 */
export function InstantPostGameReview({
  pgn,
  sans,
  playerColor,
  youWon,
  draw,
  savedId,
  resultText,
}: {
  pgn: string;
  sans: string[];
  playerColor: "w" | "b";
  youWon: boolean;
  draw: boolean;
  savedId?: string | null;
  resultText?: string;
}) {
  const [report, setReport] = useState<GameReviewResult | null>(null);
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle");
  const [copied, setCopied] = useState(false);
  const [deep, setDeep] = useState(false);

  const opening = useMemo(() => openingFromSans(sans), [sans]);

  useEffect(() => {
    if (!pgn.trim() || sans.length === 0) return;
    let cancelled = false;
    setStatus("running");
    setReport(null);

    void (async () => {
      try {
        // Instant path first (no WASM wait)
        const { analyzeGamePgnFallback, analyzeGamePgn } = await import(
          "@/lib/review/analyzeGame"
        );
        let result = await analyzeGamePgnFallback(pgn);
        // Prefer explorer opening name when PGN header is generic
        if (
          !result.openingName ||
          result.openingName === "Unknown opening" ||
          result.openingName.startsWith("http")
        ) {
          result = {
            ...result,
            openingName: opening.name,
            eco: opening.eco ?? result.eco,
          };
        }
        if (cancelled) return;
        setReport(result);
        setStatus("done");

        // Deeper Stockfish pass after the tab is idle so the board never hitchs
        const startDeep = () => {
          if (cancelled) return Promise.resolve();
          return analyzeGamePgn(pgn, {
          depth: 10,
          onProgress: () => {},
        })
          .then((deepResult) => {
            if (cancelled) return;
            setReport({
              ...deepResult,
              openingName:
                deepResult.openingName && deepResult.openingName !== "Unknown opening"
                  ? deepResult.openingName
                  : opening.name,
              eco: deepResult.eco ?? opening.eco,
            });
            setDeep(true);
          })
          .catch(() => {
            /* keep fallback */
          });
        };
        const idle = window as Window & {
          requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        };
        if (typeof idle.requestIdleCallback === "function") {
          idle.requestIdleCallback(() => void startDeep(), { timeout: 1200 });
        } else {
          window.setTimeout(() => void startDeep(), 400);
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pgn, sans.length, opening.name, opening.eco]);

  const you = report
    ? playerColor === "w"
      ? report.white
      : report.black
    : null;
  const opp = report
    ? playerColor === "w"
      ? report.black
      : report.white
    : null;

  const keyMoments = useMemo(() => {
    if (!report) return [] as ReviewMove[];
    return report.moves
      .filter(
        (m) =>
          m.color === playerColor &&
          (m.grade === "clown" ||
            m.grade === "miss" ||
            m.grade === "mistake" ||
            m.grade === "bad" ||
            m.grade === "sigma" ||
            m.grade === "awesome"),
      )
      .slice(0, 6);
  }, [report, playerColor]);

  const copyPgn = async () => {
    try {
      await navigator.clipboard.writeText(pgn);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* */
    }
  };

  const reviewHref = savedId
    ? `/review?game=${savedId}`
    : `/review?pgn=${encodeURIComponent(pgn)}`;

  return (
    <div className="sx-panel space-y-4 overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <div className="section-title">Post-game</div>
          <h2 className="text-lg font-semibold text-white mt-0.5">
            Instant game review
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {opening.eco ? `${opening.eco} · ` : ""}
            {opening.name}
            {resultText ? ` · ${resultText}` : ""}
          </p>
        </div>
        <div
          className={cn(
            "shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold",
            draw
              ? "border-white/20 text-white"
              : youWon
                ? "border-emerald-400/40 text-emerald-300 bg-emerald-500/10"
                : "border-rose-400/30 text-rose-200 bg-rose-500/10",
          )}
        >
          {draw ? "Draw" : youWon ? "Win" : "Loss"}
        </div>
      </div>

      {status === "running" && (
        <div className="flex items-center gap-3 py-6 justify-center text-sm text-[var(--text-muted)]">
          <Loader2 className="animate-spin text-white" size={18} />
          Running high-quality analysis…
        </div>
      )}

      {status === "error" && (
        <p className="text-sm text-rose-300">
          Quick analysis failed. Open full review to retry with the engine.
        </p>
      )}

      {report && you && opp && (
        <>
          {/* Dual accuracy — competitor parity */}
          <div className="grid grid-cols-2 gap-3">
            <AccuracyCard
              label="You"
              accuracy={you.accuracy}
              gameRating={you.gameRating}
              highlight
            />
            <AccuracyCard
              label={opp.name === "You" ? "Opponent" : opp.name}
              accuracy={opp.accuracy}
              gameRating={opp.gameRating}
            />
          </div>

          {/* Phase telemetry */}
          <div className="space-y-2">
            <div className="section-title">Phase accuracy</div>
            <PhaseBar label="Opening" value={you.opening.accuracy} />
            <PhaseBar label="Middlegame" value={you.middlegame.accuracy} />
            <PhaseBar label="Endgame" value={you.endgame.accuracy} />
          </div>

          {/* Grade strip */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                "sigma",
                "awesome",
                "best",
                "mistake",
                "clown",
              ] as SigmaGrade[]
            ).map((g) => {
              const n = you.counts[g] ?? 0;
              if (!n) return null;
              return (
                <span
                  key={g}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] font-mono"
                >
                  <GradeGlyph grade={g} size={16} />
                  {gradeLabel(g)} ×{n}
                </span>
              );
            })}
          </div>

          {/* Critical moments */}
          <div className="space-y-2">
            <div className="section-title flex items-center gap-1.5">
              <Target size={11} /> Key moments
            </div>
            {keyMoments.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Clean game — no major swings tagged. Open full review for the eval graph.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {keyMoments.map((m) => (
                  <li key={m.ply}>
                    <Link
                      href={`${reviewHref}&ply=${m.ply + 1}`}
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-2 hover:border-emerald-500/30 transition-colors"
                    >
                      <GradeGlyph grade={m.grade} size={20} />
                      <span className="font-mono text-sm text-white">
                        {Math.floor(m.ply / 2) + 1}
                        {m.color === "w" ? "." : "..."} {m.san}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)] truncate flex-1">
                        {gradeLabel(m.grade)}
                      </span>
                      <ChevronRight size={14} className="text-[var(--text-dim)]" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Coach one-liner */}
          {report.coachSummary && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 space-y-1">
              <div className="section-title">Coach</div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {report.coachSummary}
              </p>
            </div>
          )}

          <p className="text-[10px] text-[var(--text-dim)] flex items-center gap-1.5">
            <Zap size={10} className="text-amber-400" />
            {deep ? "Deep engine pass complete" : "Instant analysis · engine deepening…"}
          </p>
        </>
      )}

      <NextLoop
        mistakeCount={keyMoments.filter((m) =>
          m.grade === "clown" || m.grade === "miss" || m.grade === "mistake" || m.grade === "bad",
        ).length}
        reviewHref={reviewHref}
      />

      <div className="flex flex-wrap gap-2 pt-1 border-t border-white/10">
        <Link href={reviewHref} className="btn btn-primary !py-2 !text-xs flex-1 min-w-[8rem]">
          <Rocket size={14} />
          Full review
        </Link>
        <button
          type="button"
          className="btn btn-secondary !py-2 !text-xs"
          onClick={() => void copyPgn()}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "PGN copied" : "Copy PGN"}
        </button>
        <Link
          href="/scout"
          className="btn btn-ghost !py-2 !text-xs"
          title="Prep next opponent"
        >
          <Share2 size={14} />
          Scout
        </Link>
      </div>
    </div>
  );
}

function AccuracyCard({
  label,
  accuracy,
  gameRating,
  highlight,
}: {
  label: string;
  accuracy: number;
  gameRating: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border p-3 space-y-1",
        highlight
          ? "border-emerald-500/30 bg-emerald-500/10"
          : "border-white/10 bg-white/[0.03]",
      )}
    >
      <div className="text-[10px] uppercase text-[var(--text-dim)]">{label}</div>
      <div className="text-3xl font-bold font-mono tracking-tight text-white">
        {accuracy.toFixed(1)}
        <span className="text-sm text-[var(--text-dim)]">%</span>
      </div>
      <div className="text-[11px] font-mono text-[var(--text-muted)]">
        Perf ~{gameRating}
      </div>
    </div>
  );
}

function PhaseBar({ label, value }: { label: string; value: number }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-20 text-[var(--text-muted)] shrink-0">{label}</span>
      <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-emerald-500 transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-10 text-right font-mono text-white tabular-nums">
        {value.toFixed(0)}%
      </span>
    </div>
  );
}
