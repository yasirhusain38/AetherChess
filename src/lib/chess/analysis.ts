import { Chess, type Move } from "chess.js";
import type { ClassifiedMove, GameSummary, MoveClass } from "./types";

const PIECE_VALUE: Record<string, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

function material(chess: Chess, color: "w" | "b") {
  return chess
    .board()
    .flat()
    .filter((p) => p && p.color === color)
    .reduce((s, p) => s + PIECE_VALUE[p!.type], 0);
}

function roughEval(chess: Chess): number {
  // Material-only — never generate legal moves here (that froze DNA on 80 games).
  const w = material(chess, "w");
  const b = material(chess, "b");
  let cp = (w - b) * 100;
  const turn = chess.turn();

  if (chess.isCheckmate()) {
    return turn === "w" ? -10000 : 10000;
  }
  if (chess.isDraw()) return 0;
  if (chess.isCheck()) {
    cp += turn === "w" ? -25 : 25;
  }
  return cp;
}

const CLASSIFY_CACHE_MAX = 240;
const classifyCache = new Map<string, GameSummary>();

function classifyCacheKey(pgnOrHistory: string[] | string): string {
  if (Array.isArray(pgnOrHistory)) return `s:${pgnOrHistory.join(" ")}`;
  const s = pgnOrHistory;
  if (s.length < 6000) return `p:${s}`;
  let h = 2166136261;
  const step = Math.max(1, Math.floor(s.length / 500));
  for (let i = 0; i < s.length; i += step) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `p:${s.length}:${h}`;
}

function classifyDelta(delta: number, isCapture: boolean, isCheck: boolean, ply: number): MoveClass {
  // delta = evalAfter - evalBefore from mover perspective (positive = improved)
  if (ply < 8 && !isCapture) return "book";
  if (delta >= 180) return "brilliant";
  if (delta >= 90) return "great";
  if (delta >= 35) return "best";
  if (delta >= 10) return "excellent";
  if (delta >= -25) return "good";
  if (delta >= -80) return "inaccuracy";
  if (delta >= -180) return "mistake";
  if (isCheck && delta < -100) return "miss";
  return "blunder";
}

const COMMENTS: Record<MoveClass, string[]> = {
  brilliant: [
    "A dazzling resource — hard for most humans to find.",
    "Brilliant. This flips the evaluation with style.",
  ],
  great: ["Great move. You found the strong idea.", "Excellent calculation — pressure increases."],
  best: ["Best move. Engine-approved.", "Precise. Keeps maximum advantage."],
  excellent: ["Excellent. Clean and purposeful.", "Strong continuation."],
  good: ["Solid. Nothing wrong here.", "Good practical choice."],
  book: ["Theory move — on well-known ground.", "Opening theory. Keep developing with a plan."],
  inaccuracy: [
    "Slight inaccuracy. A cleaner move was available.",
    "A bit imprecise — small edge slips away.",
  ],
  mistake: [
    "Mistake. Opponent can punish this.",
    "This hands over a real chance — recalculate tactics.",
  ],
  blunder: [
    "Blunder. Material or mate threats appear.",
    "Heavy error — check hanging pieces and forced lines.",
  ],
  miss: ["Missed a stronger shot — look for checks, captures, threats.", "A bigger idea was hiding."],
};

function commentFor(c: MoveClass) {
  const list = COMMENTS[c];
  return list[Math.floor(Math.random() * list.length)];
}

export function classifyGame(pgnOrHistory: string[] | string): GameSummary {
  const cacheKey = classifyCacheKey(pgnOrHistory);
  const hit = classifyCache.get(cacheKey);
  if (hit) return hit;

  const chess = new Chess();
  const movesVerbose: Move[] = [];

  if (Array.isArray(pgnOrHistory)) {
    for (const san of pgnOrHistory) {
      try {
        const m = chess.move(san);
        if (!m) break;
        movesVerbose.push(m);
      } catch {
        break;
      }
    }
  } else {
    try {
      chess.loadPgn(pgnOrHistory);
    } catch {
      /* try partial */
    }
    const sans = chess.history();
    chess.reset();
    for (const san of sans) {
      try {
        const m = chess.move(san);
        if (m) movesVerbose.push(m);
      } catch {
        break;
      }
    }
  }

  chess.reset();
  const classified: ClassifiedMove[] = [];
  let prevEval = roughEval(chess);
  const whiteScores: number[] = [];
  const blackScores: number[] = [];
  const critical: number[] = [];

  movesVerbose.forEach((m, i) => {
    chess.move(m);
    const after = roughEval(chess);
    const moverIsWhite = m.color === "w";
    // eval from white POV; convert to mover perspective delta
    const delta = moverIsWhite ? after - prevEval : prevEval - after;
    const classification = classifyDelta(delta, Boolean(m.captured), m.san.includes("+"), i);
    if (classification === "blunder" || classification === "mistake" || classification === "brilliant") {
      critical.push(i);
    }
    const quality =
      classification === "brilliant" || classification === "great" || classification === "best"
        ? 100
        : classification === "excellent"
          ? 95
          : classification === "good" || classification === "book"
            ? 85
            : classification === "inaccuracy"
              ? 60
              : classification === "mistake"
                ? 35
                : 10;
    if (moverIsWhite) whiteScores.push(quality);
    else blackScores.push(quality);

    classified.push({
      san: m.san,
      from: m.from,
      to: m.to,
      color: m.color,
      classification,
      comment: commentFor(classification),
      evalBefore: prevEval,
      evalAfter: after,
    });
    prevEval = after;
  });

  const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 90);

  let result: GameSummary["result"] = "*";
  let reason = "Game in progress";
  if (chess.isCheckmate()) {
    result = chess.turn() === "w" ? "0-1" : "1-0";
    reason = "Checkmate";
  } else if (chess.isStalemate()) {
    result = "1/2-1/2";
    reason = "Stalemate";
  } else if (chess.isThreefoldRepetition()) {
    result = "1/2-1/2";
    reason = "Threefold repetition";
  } else if (chess.isInsufficientMaterial()) {
    result = "1/2-1/2";
    reason = "Insufficient material";
  } else if (chess.isDraw()) {
    result = "1/2-1/2";
    reason = "Draw";
  }

  const summary: GameSummary = {
    result,
    reason,
    accuracyWhite: Math.round(avg(whiteScores) * 10) / 10,
    accuracyBlack: Math.round(avg(blackScores) * 10) / 10,
    moves: classified,
    criticalMoments: critical,
  };
  classifyCache.set(cacheKey, summary);
  if (classifyCache.size > CLASSIFY_CACHE_MAX) {
    const oldest = classifyCache.keys().next().value;
    if (oldest) classifyCache.delete(oldest);
  }
  return summary;
}

export function classColor(c: MoveClass): string {
  switch (c) {
    case "brilliant":
      return "var(--sigma)";
    case "great":
      return "var(--awesome)";
    case "best":
      return "var(--accent)";
    case "excellent":
    case "good":
      return "var(--nice)";
    case "book":
      return "#90a4ae";
    case "inaccuracy":
      return "var(--warning)";
    case "mistake":
      return "#ff8a4c";
    case "blunder":
    case "miss":
      return "var(--clown)";
  }
}

/** Chessigma-style labels (Sigma → Clown) for report UI */
export function classLabel(c: MoveClass): string {
  const map: Record<MoveClass, string> = {
    brilliant: "Sigma",
    great: "Awesome",
    best: "Best",
    excellent: "Nice",
    good: "Good",
    book: "Theory",
    inaccuracy: "Inaccuracy",
    mistake: "Mistake",
    blunder: "Clown",
    miss: "Miss",
  };
  return map[c] ?? c;
}

export function classPillClass(c: MoveClass): string {
  switch (c) {
    case "brilliant":
      return "grade-sigma";
    case "great":
      return "grade-awesome";
    case "best":
      return "grade-best";
    case "excellent":
    case "good":
      return "grade-nice";
    case "book":
      return "grade-book";
    case "inaccuracy":
      return "grade-inaccuracy";
    case "mistake":
      return "grade-mistake";
    case "blunder":
    case "miss":
      return "grade-clown";
  }
}

export function gradeCounts(moves: { classification: MoveClass }[]) {
  const order: MoveClass[] = [
    "brilliant",
    "great",
    "best",
    "excellent",
    "good",
    "book",
    "inaccuracy",
    "mistake",
    "blunder",
    "miss",
  ];
  const c: Partial<Record<MoveClass, number>> = {};
  for (const m of moves) {
    c[m.classification] = (c[m.classification] ?? 0) + 1;
  }
  return order
    .filter((k) => (c[k] ?? 0) > 0)
    .map((k) => ({ key: k, label: classLabel(k), count: c[k]!, pill: classPillClass(k) }));
}
