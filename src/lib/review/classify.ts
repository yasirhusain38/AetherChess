import type { SigmaGrade } from "./types";

/**
 * Chessigma-style classification from centipawn loss (mover POV).
 * Thresholds approximate public Chessigma / educational analyzers.
 */
export function gradeFromCpl(
  cpl: number,
  opts: {
    isBook?: boolean;
    isBest?: boolean;
    isOnlyMove?: boolean;
    isSacrifice?: boolean;
    winsMaterial?: boolean;
    wasWinning?: boolean;
    missedMate?: boolean;
  } = {},
): SigmaGrade {
  if (opts.isBook) return "book";
  if (opts.missedMate && cpl > 200) return "miss";
  if (opts.isSacrifice && cpl <= 15 && opts.winsMaterial) return "sigma";
  if (opts.isBest || cpl <= 5) {
    if (opts.isSacrifice) return "awesome";
    if (opts.isOnlyMove && cpl <= 2) return "best";
    return cpl <= 2 ? "best" : "excellent";
  }
  if (cpl <= 20) return "good";
  if (cpl <= 50) return "strange";
  if (cpl <= 100) return "inaccuracy";
  if (cpl <= 200) return "mistake";
  if (cpl <= 350) return "bad";
  if (opts.wasWinning && cpl > 350) return "clown";
  return cpl > 500 ? "clown" : "bad";
}

export function gradeLabel(g: SigmaGrade): string {
  const map: Record<SigmaGrade, string> = {
    sigma: "Sigma",
    awesome: "Awesome",
    best: "Best",
    excellent: "Excellent",
    good: "Good",
    book: "Theory",
    strange: "Strange",
    inaccuracy: "Inaccuracy",
    mistake: "Mistake",
    bad: "Bad",
    miss: "Miss",
    clown: "Clown",
  };
  return map[g];
}

/** Tailwind / CSS class suffixes matching Chessigma palette */
export function gradeTone(g: SigmaGrade): {
  text: string;
  bg: string;
  hex: string;
  ring: string;
} {
  switch (g) {
    case "sigma":
      return { text: "text-teal-300", bg: "bg-teal-500/20", hex: "#2dd4bf", ring: "ring-teal-400/50" };
    case "awesome":
      return { text: "text-sky-300", bg: "bg-sky-500/20", hex: "#38bdf8", ring: "ring-sky-400/50" };
    case "best":
    case "excellent":
    case "good":
      return { text: "text-emerald-300", bg: "bg-emerald-500/20", hex: "#81b64c", ring: "ring-emerald-400/50" };
    case "book":
      return { text: "text-slate-300", bg: "bg-slate-500/20", hex: "#94a3b8", ring: "ring-slate-400/40" };
    case "strange":
    case "inaccuracy":
      return { text: "text-amber-300", bg: "bg-amber-500/20", hex: "#fbbf24", ring: "ring-amber-400/50" };
    case "mistake":
    case "bad":
      return { text: "text-orange-300", bg: "bg-orange-500/20", hex: "#fb923c", ring: "ring-orange-400/50" };
    case "miss":
    case "clown":
      return { text: "text-rose-300", bg: "bg-rose-500/20", hex: "#f43f5e", ring: "ring-rose-400/50" };
  }
}

/** Win% style accuracy from average CPL (Lichess-ish) */
export function accuracyFromCpls(cpls: number[]): number {
  if (!cpls.length) return 100;
  const avg =
    cpls.reduce((a, b) => a + Math.min(1000, Math.max(0, b)), 0) / cpls.length;
  // Map avg CPL to accuracy % (roughly Chess.com-like curve)
  const acc = 103.1668 * Math.exp(-0.04354 * avg) - 3.1669;
  return Math.round(Math.max(0, Math.min(100, acc)) * 10) / 10;
}

/** Estimated performance rating from accuracy + opponent */
export function gameRatingFromAccuracy(accuracy: number, oppRating: number | null): number {
  const base = oppRating ?? 1200;
  // Simple mapping: 50% ≈ base-200, 90% ≈ base+150
  const delta = ((accuracy - 70) / 20) * 150;
  return Math.round(Math.max(100, Math.min(3000, base + delta)));
}

export function phaseOfPly(ply: number, total: number): "opening" | "middlegame" | "endgame" {
  if (ply < 16) return "opening";
  if (ply > total * 0.7 || ply > 50) return "endgame";
  return "middlegame";
}

export const GRADE_ORDER: SigmaGrade[] = [
  "sigma",
  "awesome",
  "best",
  "excellent",
  "good",
  "book",
  "strange",
  "inaccuracy",
  "mistake",
  "bad",
  "miss",
  "clown",
];

export const REPORT_COUNTERS: SigmaGrade[] = [
  "sigma",
  "awesome",
  "best",
  "strange",
  "bad",
  "miss",
  "clown",
];

export function commentForGrade(g: SigmaGrade, san: string): string {
  switch (g) {
    case "sigma":
      return `${san} — Sigma! A brilliant resource most humans miss.`;
    case "awesome":
      return `${san} — Awesome find under pressure.`;
    case "best":
      return `${san} — Best move. Engine approved.`;
    case "excellent":
      return `${san} — Excellent, keeps full control.`;
    case "good":
      return `${san} — Solid practical move.`;
    case "book":
      return `${san} — Theory. Standard opening line.`;
    case "strange":
      return `${san} — Strange. Slightly off the best path.`;
    case "inaccuracy":
      return `${san} — Inaccuracy. A cleaner idea was available.`;
    case "mistake":
      return `${san} — Mistake. Opponent can punish this.`;
    case "bad":
      return `${san} — Bad. Significant edge given away.`;
    case "miss":
      return `${san} — Missed a strong tactical shot.`;
    case "clown":
      return `${san} — Clown. Heavy blunder — recalculate checks, captures, threats.`;
  }
}
