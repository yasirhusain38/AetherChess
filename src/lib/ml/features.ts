import { Chess, type Square } from "chess.js";

/**
 * Hand-crafted chess features for ML-style evaluation / policy.
 * Vector is always white-POV (positive = good for White).
 */
export const FEATURE_DIM = 32;

const FILES = "abcdefgh";

function sqIdx(sq: string) {
  return (Number(sq[1]) - 1) * 8 + (sq.charCodeAt(0) - 97);
}

/** Extract 32-dim feature vector from FEN */
export function extractFeatures(fen: string): Float32Array {
  const v = new Float32Array(FEATURE_DIM);
  let chess: Chess;
  try {
    chess = new Chess(fen);
  } catch {
    return v;
  }

  const mat = { w: 0, b: 0 };
  const phaseMat = { w: 0, b: 0 }; // non-pawn material
  const pawnFiles = { w: new Array(8).fill(0), b: new Array(8).fill(0) };
  let wKing = -1;
  let bKing = -1;
  let wBishops = 0;
  let bBishops = 0;
  let wKnights = 0;
  let bKnights = 0;
  let center = 0; // white pieces on c4-f5

  const PV: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  for (const row of chess.board()) {
    for (const p of row) {
      if (!p) continue;
      const val = PV[p.type] ?? 0;
      mat[p.color] += val;
      if (p.type !== "p" && p.type !== "k") phaseMat[p.color] += val;
      if (p.type === "k") {
        if (p.color === "w") wKing = sqIdx(p.square);
        else bKing = sqIdx(p.square);
      }
      if (p.type === "b") {
        if (p.color === "w") wBishops++;
        else bBishops++;
      }
      if (p.type === "n") {
        if (p.color === "w") wKnights++;
        else bKnights++;
      }
      if (p.type === "p") {
        const f = p.square.charCodeAt(0) - 97;
        pawnFiles[p.color][f]++;
      }
      const file = p.square.charCodeAt(0) - 97;
      const rank = Number(p.square[1]) - 1;
      if (file >= 2 && file <= 5 && rank >= 3 && rank <= 4) {
        center += p.color === "w" ? 1 : -1;
      }
    }
  }

  // 0–3 material
  v[0] = (mat.w - mat.b) / 39;
  v[1] = mat.w / 39;
  v[2] = mat.b / 39;
  v[3] = (phaseMat.w + phaseMat.b) / 62; // game phase (1=opening-ish)

  // 4–7 bishop pair / knights
  v[4] = wBishops >= 2 ? 1 : 0;
  v[5] = bBishops >= 2 ? -1 : 0;
  v[6] = (wKnights - bKnights) / 2;
  v[7] = (wBishops - bBishops) / 2;

  // 8–11 mobility (side to move + estimate)
  const stm = chess.turn();
  const mob = chess.moves().length;
  v[8] = Math.min(1, mob / 40) * (stm === "w" ? 1 : -1);
  v[9] = chess.inCheck() ? (stm === "w" ? -1 : 1) : 0;

  // 12–17 pawn structure
  let doubled = 0;
  let isolated = 0;
  let passed = 0;
  for (let f = 0; f < 8; f++) {
    if (pawnFiles.w[f] > 1) doubled += pawnFiles.w[f] - 1;
    if (pawnFiles.b[f] > 1) doubled -= pawnFiles.b[f] - 1;
    const wIso =
      pawnFiles.w[f] > 0 &&
      (f === 0 || pawnFiles.w[f - 1] === 0) &&
      (f === 7 || pawnFiles.w[f + 1] === 0);
    const bIso =
      pawnFiles.b[f] > 0 &&
      (f === 0 || pawnFiles.b[f - 1] === 0) &&
      (f === 7 || pawnFiles.b[f + 1] === 0);
    if (wIso) isolated++;
    if (bIso) isolated--;
    // crude passed: no enemy pawns on file or adjacent ahead (simplified)
    if (pawnFiles.w[f] && !pawnFiles.b[f]) passed += 0.5;
    if (pawnFiles.b[f] && !pawnFiles.w[f]) passed -= 0.5;
  }
  v[12] = doubled / 4;
  v[13] = isolated / 4;
  v[14] = passed / 4;
  v[15] = (pawnFiles.w.reduce((a, b) => a + b, 0) - pawnFiles.b.reduce((a, b) => a + b, 0)) / 8;

  // 16–21 king safety / position
  if (wKing >= 0) {
    const wf = wKing % 8;
    const wr = Math.floor(wKing / 8);
    v[16] = wr / 7; // king rank advance
    v[17] = Math.abs(wf - 3.5) / 3.5; // center vs wing
  }
  if (bKing >= 0) {
    const bf = bKing % 8;
    const br = Math.floor(bKing / 8);
    v[18] = (7 - br) / 7;
    v[19] = Math.abs(bf - 3.5) / 3.5;
  }
  // castling rights
  const rights = fen.split(" ")[2] || "-";
  v[20] = (rights.includes("K") ? 0.5 : 0) + (rights.includes("Q") ? 0.5 : 0);
  v[21] = -((rights.includes("k") ? 0.5 : 0) + (rights.includes("q") ? 0.5 : 0));

  // 22–25 center control
  v[22] = center / 8;
  // piece activity proxy: queens / rooks developed
  let wDev = 0;
  let bDev = 0;
  for (const row of chess.board()) {
    for (const p of row) {
      if (!p || p.type === "p" || p.type === "k") continue;
      const r = Number(p.square[1]);
      if (p.color === "w" && r > 1) wDev++;
      if (p.color === "b" && r < 8) bDev++;
    }
  }
  v[23] = (wDev - bDev) / 10;
  v[24] = wDev / 10;
  v[25] = -bDev / 10;

  // 26–31 tactical hints
  const captures = chess.moves({ verbose: true }).filter((m) => m.captured).length;
  v[26] = Math.min(1, captures / 8) * (stm === "w" ? 1 : -1);
  v[27] = chess.isCheckmate() ? (stm === "w" ? -1 : 1) : 0;
  v[28] = chess.isDraw() ? 0.1 : 0;
  // space: pawns advanced
  let wSpace = 0;
  let bSpace = 0;
  for (const row of chess.board()) {
    for (const p of row) {
      if (!p || p.type !== "p") continue;
      const r = Number(p.square[1]);
      if (p.color === "w") wSpace += r - 2;
      else bSpace += 7 - r;
    }
  }
  v[29] = (wSpace - bSpace) / 24;
  v[30] = (mat.w + mat.b) > 20 ? 1 : (mat.w + mat.b) / 20; // middlegame flag
  v[31] = stm === "w" ? 0.05 : -0.05; // tempo

  return v;
}

/** Move-level features for policy prior (relative to position after move approx). */
export function movePolicyScore(
  fen: string,
  move: { san: string; captured?: string; promotion?: string; flags?: string },
): number {
  let s = 0;
  if (move.san.includes("#")) s += 50;
  if (move.san.includes("+")) s += 2.2;
  if (move.captured) s += 3.5;
  if (move.promotion) s += 4;
  if (move.flags?.includes("k") || move.flags?.includes("q")) s += 1.5;
  // centralizing
  const to = move.san.match(/([a-h][1-8])/)?.[1];
  if (to) {
    const f = to.charCodeAt(0) - 97;
    const r = Number(to[1]) - 1;
    if (f >= 2 && f <= 5 && r >= 2 && r <= 5) s += 0.8;
  }
  // developing
  if (/^N|^B/.test(move.san) && !move.captured) s += 0.4;
  void fen;
  return s;
}

export function kingSafetyAround(chess: Chess, color: "w" | "b"): number {
  // higher = safer
  let king: Square | null = null;
  for (const row of chess.board()) {
    for (const p of row) {
      if (p && p.type === "k" && p.color === color) king = p.square;
    }
  }
  if (!king) return -10;
  const f = king.charCodeAt(0) - 97;
  const r = Number(king[1]) - 1;
  let shield = 0;
  const dir = color === "w" ? 1 : -1;
  for (const df of [-1, 0, 1]) {
    const nf = f + df;
    const nr = r + dir;
    if (nf < 0 || nf > 7 || nr < 0 || nr > 7) continue;
    const sq = `${FILES[nf]}${nr + 1}` as Square;
    const p = chess.get(sq);
    if (p && p.type === "p" && p.color === color) shield += 1;
  }
  return shield;
}
