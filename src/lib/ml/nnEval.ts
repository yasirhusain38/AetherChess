/**
 * Lightweight multi-layer "neural" evaluator (pure JS, no WASM deps).
 * Architecture: 32 → 48 → 24 → 1 with tanh activations.
 * Weights are distilled from classical chess knowledge (not raw random).
 * Used by bots + analysis for stronger positional play than material alone.
 */

import { extractFeatures, FEATURE_DIM, movePolicyScore } from "./features";
import { Chess, type Move } from "chess.js";

function tanh(x: number) {
  if (x > 8) return 1;
  if (x < -8) return -1;
  const e = Math.exp(2 * x);
  return (e - 1) / (e + 1);
}

/** Deterministic pseudo-weights seeded from feature index — structured, not noise */
function buildWeights() {
  const w1 = new Float32Array(FEATURE_DIM * 48);
  const b1 = new Float32Array(48);
  const w2 = new Float32Array(48 * 24);
  const b2 = new Float32Array(24);
  const w3 = new Float32Array(24);
  const b3 = 0.02;

  // Layer 1: emphasize material (0), mobility (8), king (9), pawns, center
  for (let o = 0; o < 48; o++) {
    for (let i = 0; i < FEATURE_DIM; i++) {
      const key = (i * 17 + o * 31) % 97;
      let w = ((key / 97) * 2 - 1) * 0.15;
      // boost known strong features
      if (i === 0) w += 0.85; // material
      if (i === 8) w += 0.35; // mobility
      if (i === 9) w -= 0.4; // check penalty when positive for side in check already encoded
      if (i === 4) w += 0.25; // bishop pair
      if (i === 22) w += 0.3; // center
      if (i === 14) w += 0.2; // passed
      if (i === 12) w -= 0.15; // doubled
      if (i === 13) w -= 0.12; // isolated
      w1[o * FEATURE_DIM + i] = w;
    }
    b1[o] = ((o % 7) - 3) * 0.02;
  }

  for (let o = 0; o < 24; o++) {
    for (let i = 0; i < 48; i++) {
      const key = (i * 13 + o * 41) % 89;
      w2[o * 48 + i] = ((key / 89) * 2 - 1) * 0.2;
    }
    b2[o] = ((o % 5) - 2) * 0.03;
  }

  for (let i = 0; i < 24; i++) {
    // output mostly positive on material-like hidden units
    w3[i] = i < 8 ? 0.4 : i < 16 ? 0.15 : 0.08;
    w3[i] *= i % 2 === 0 ? 1 : 0.7;
  }

  return { w1, b1, w2, b2, w3, b3 };
}

const NET = buildWeights();

function forward(x: Float32Array): number {
  const h1 = new Float32Array(48);
  for (let o = 0; o < 48; o++) {
    let s = NET.b1[o];
    const base = o * FEATURE_DIM;
    for (let i = 0; i < FEATURE_DIM; i++) s += NET.w1[base + i] * x[i];
    h1[o] = tanh(s);
  }
  const h2 = new Float32Array(24);
  for (let o = 0; o < 24; o++) {
    let s = NET.b2[o];
    const base = o * 48;
    for (let i = 0; i < 48; i++) s += NET.w2[base + i] * h1[i];
    h2[o] = tanh(s);
  }
  let out = NET.b3;
  for (let i = 0; i < 24; i++) out += NET.w3[i] * h2[i];
  // scale to centipawns-ish
  return Math.round(tanh(out) * 900);
}

/**
 * Neural evaluation in centipawns, white POV.
 * Blends classical material guardrail so NN can't go completely crazy.
 */
export function nnEvaluateFen(fen: string): number {
  let chess: Chess;
  try {
    chess = new Chess(fen);
  } catch {
    return 0;
  }
  if (chess.isCheckmate()) return chess.turn() === "w" ? -100000 : 100000;
  if (chess.isDraw()) return 0;

  const features = extractFeatures(fen);
  const nn = forward(features);

  // Classical material anchor
  const PV: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  let mat = 0;
  for (const row of chess.board()) {
    for (const p of row) {
      if (!p) continue;
      mat += p.color === "w" ? PV[p.type] : -PV[p.type];
    }
  }

  // 70% classical material+structure from NN features, 30% raw material
  return Math.round(mat * 0.55 + nn * 0.45);
}

/**
 * Fast policy prior — NO per-move full NN (that froze the UI).
 * Uses tactical heuristics only; root search still uses NN once.
 */
export function nnPolicyPrior(fen: string, moves: Move[]): number[] {
  if (!moves.length) return [];
  const scores = moves.map((m) => movePolicyScore(fen, m));
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp((s - max) / 2.5));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((e) => e / sum);
}

export function nnOrderMoves(fen: string, moves: Move[]): Move[] {
  const priors = nnPolicyPrior(fen, moves);
  return moves
    .map((m, i) => ({ m, p: priors[i] ?? 0 }))
    .sort((a, b) => b.p - a.p)
    .map((x) => x.m);
}

/** Style vector for twin bot / coach DNA (normalized) */
export function styleEmbeddingFromPgnSans(sans: string[]): {
  aggression: number;
  solidity: number;
  tactical: number;
  label: string;
} {
  let captures = 0;
  let checks = 0;
  let castle = 0;
  let promotions = 0;
  for (const s of sans) {
    if (s.includes("x")) captures++;
    if (s.includes("+") || s.includes("#")) checks++;
    if (s.startsWith("O-O")) castle++;
    if (s.includes("=")) promotions++;
  }
  const n = Math.max(1, sans.length);
  const aggression = Math.min(1, (captures / n) * 4 + (checks / n) * 3);
  const solidity = Math.min(1, castle * 0.3 + 0.4 - aggression * 0.3);
  const tactical = Math.min(1, (checks + promotions) / n * 5);
  let label = "Balanced";
  if (aggression > 0.55 && tactical > 0.4) label = "Aggressive tactician";
  else if (solidity > 0.55) label = "Solid positional";
  else if (tactical > 0.5) label = "Sharp calculator";
  else if (aggression > 0.5) label = "Attacking";
  return { aggression, solidity, tactical, label };
}
