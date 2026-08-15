/**
 * Fair-play *signals*, not verdicts.
 * Never show these to the public as "cheating".
 */
import type { ReviewMove } from "@/lib/review/types";

export type SignalKind =
  | "engine_correlation"
  | "timing_consistency"
  | "impossible_speed"
  | "rating_plunge"
  | "account_sharing_hint";

export interface FairPlaySignal {
  kind: SignalKind;
  weight: number; // 0–1
  note: string;
}

export interface FairPlayAssessment {
  risk: "low" | "review" | "high";
  score: number;
  signals: FairPlaySignal[];
  policy: string;
}

export function assessGameFairPlay(opts: {
  moves: ReviewMove[];
  rated?: boolean;
  ratingBefore?: number;
  ratingAfter?: number;
}): FairPlayAssessment {
  const signals: FairPlaySignal[] = [];
  const moves = opts.moves.filter((m) => m.color === "w" || m.color === "b");
  const timed = moves.filter((m) => typeof m.timeSpentMs === "number" && (m.timeSpentMs || 0) > 0);

  if (moves.length >= 16) {
    const matches = moves.filter(
      (m) => m.bestMoveSan && m.bestMoveSan === m.san && m.cpl <= 8,
    ).length;
    const corr = matches / moves.length;
    if (corr >= 0.92 && moves.length >= 24) {
      signals.push({
        kind: "engine_correlation",
        weight: Math.min(1, (corr - 0.85) * 4),
        note: `${Math.round(corr * 100)}% of moves match the stored engine first choice. Needs a human reviewer — strong players also do this in book.`,
      });
    }
  }

  if (timed.length >= 12) {
    const xs = timed.map((m) => m.timeSpentMs || 0);
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    const variance = xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length;
    const sd = Math.sqrt(variance);
    if (mean > 400 && mean < 2500 && sd < 180) {
      signals.push({
        kind: "timing_consistency",
        weight: 0.55,
        note: `Move times cluster tightly (σ=${Math.round(sd)}ms around ${Math.round(mean)}ms). Could be a bot clock or a very even human. Review only.`,
      });
    }
    const instant = xs.filter((t) => t < 80).length;
    if (instant >= 8 && moves.length >= 20) {
      signals.push({
        kind: "impossible_speed",
        weight: 0.4,
        note: `${instant} moves under 80ms with a full think list — premove or automation. Not proof of engine use.`,
      });
    }
  }

  if (
    opts.ratingBefore != null &&
    opts.ratingAfter != null &&
    opts.ratingBefore - opts.ratingAfter > 180 &&
    (opts.rated ?? true)
  ) {
    signals.push({
      kind: "rating_plunge",
      weight: 0.35,
      note: "Large rating drop in one game. Possible sandbag or a tilt collapse. Do not restrict on this alone.",
    });
  }

  const score = Math.min(100, Math.round(signals.reduce((a, s) => a + s.weight * 40, 0)));
  const risk: FairPlayAssessment["risk"] =
    score >= 70 ? "high" : score >= 35 ? "review" : "low";

  return {
    risk,
    score,
    signals,
    policy:
      "Internal use only. No public accusation from a single game. Two independent reviewers before any restriction.",
  };
}
