import { Chess, type Move } from "chess.js";
import { depthForRating, engineMove } from "./engine";
import { nnOrderMoves, styleEmbeddingFromPgnSans } from "@/lib/ml/nnEval";
import type { BotConfig } from "./botPresets";

export type { BotConfig, BotStyle } from "./botPresets";
export {
  BOT_PRESETS,
  botDelayMs,
  createTwinBot,
} from "./botPresets";

/**
 * Opening book from world championship / classical tournament mainlines.
 * SAN tokens without move numbers.
 */
const TOURNAMENT_BOOK: string[][] = [
  // Ruy Lopez — World Championship staple
  ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Be7", "Re1", "b5", "Bb3", "d6", "c3", "O-O"],
  ["e4", "e5", "Nf3", "Nc6", "Bb5", "Nf6", "O-O", "Nxe4", "d4", "Nd6", "Bxc6", "dxc6"],
  // Italian / Giuoco
  ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6", "d4", "exd4", "cxd4", "Bb4+"],
  ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "d3", "Bc5", "c3", "d6", "O-O", "a6"],
  // Sicilian Najdorf / Open
  ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6", "Be3", "e5", "Nb3", "Be6"],
  ["e4", "c5", "Nf3", "Nc6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "e5", "Ndb5", "d6"],
  ["e4", "c5", "Nf3", "e6", "d4", "cxd4", "Nxd4", "Nc6", "Nc3", "Qc7"],
  // French
  ["e4", "e6", "d4", "d5", "Nc3", "Bb4", "e5", "c5", "a3", "Bxc3+", "bxc3", "Ne7"],
  ["e4", "e6", "d4", "d5", "Nd2", "c5", "exd5", "Qxd5", "Ngf3", "cxd4"],
  // Caro-Kann
  ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Bf5", "Ng3", "Bg6", "h4", "h6"],
  ["e4", "c6", "d4", "d5", "e5", "Bf5", "Nf3", "e6", "Be2", "c5"],
  // Queen's Gambit / Slav
  ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Bg5", "Be7", "e3", "O-O", "Nf3", "h6"],
  ["d4", "d5", "c4", "c6", "Nf3", "Nf6", "Nc3", "dxc4", "a4", "Bf5"],
  ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "cxd5", "exd5", "Bg5", "c6"],
  // Nimzo / QID / KID
  ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4", "e3", "O-O", "Bd3", "d5", "Nf3", "c5"],
  ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "Nf3", "O-O", "Be2", "e5"],
  ["d4", "Nf6", "c4", "g6", "Nc3", "d5", "cxd5", "Nxd5", "e4", "Nxc3", "bxc3", "Bg7"],
  // English / Catalan flavours
  ["c4", "e5", "Nc3", "Nf6", "Nf3", "Nc6", "g3", "d5", "cxd5", "Nxd5"],
  ["d4", "Nf6", "c4", "e6", "g3", "d5", "Bg2", "Be7", "Nf3", "O-O", "O-O", "dxc4"],
  // London / solid systems
  ["d4", "d5", "Nf3", "Nf6", "Bf4", "c5", "e3", "Nc6", "c3", "Qb6"],
  ["d4", "Nf6", "Nf3", "g6", "Bf4", "Bg7", "e3", "O-O", "Be2", "d6"],
  // Petroff
  ["e4", "e5", "Nf3", "Nf6", "Nxe5", "d6", "Nf3", "Nxe4", "d4", "d5", "Bd3", "Bd6"],
  // Scandinavian
  ["e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5", "d4", "Nf6", "Nf3", "c6"],
];

/**
 * Opening book. Pass SAN history when loading from FEN (chess.history() is empty
 * on FEN-only positions — that was breaking book mid-game for twin/bot).
 */
function bookMove(
  fen: string,
  extraLines: string[] = [],
  historySans: string[] = [],
): Move | null {
  const chess = new Chess(fen);
  const history =
    historySans.length > 0 ? historySans : chess.history();
  const lines = [
    ...TOURNAMENT_BOOK,
    ...extraLines.map((l) =>
      l
        .replace(/\d+\./g, " ")
        .trim()
        .split(/\s+/)
        .filter(Boolean),
    ),
  ];

  const candidates: string[] = [];
  for (const line of lines) {
    if (history.length >= line.length) continue;
    let match = true;
    for (let i = 0; i < history.length; i++) {
      if (history[i] !== line[i]) {
        match = false;
        break;
      }
    }
    if (match && line[history.length]) candidates.push(line[history.length]);
  }
  if (!candidates.length) return null;

  // Prefer most common book continuation
  const freq = new Map<string, number>();
  for (const c of candidates) freq.set(c, (freq.get(c) ?? 0) + 1);
  const bestSan = [...freq.entries()].sort((a, b) => b[1] - a[1])[0][0];
  try {
    const m = chess.move(bestSan);
    return m;
  } catch {
    return null;
  }
}

const PIECE_VALUE: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

function materialEval(chess: Chess, color: "w" | "b"): number {
  let s = 0;
  for (const row of chess.board()) {
    for (const p of row) {
      if (!p) continue;
      const v = PIECE_VALUE[p.type];
      s += p.color === color ? v : -v;
    }
  }
  return s;
}

/** Avoid hanging pieces with a 1-ply safety filter */
function isSafeEnough(fen: string, move: Move, rating: number): boolean {
  if (rating < 900) return true;
  const c = new Chess(fen);
  c.move(move);
  if (c.isCheckmate()) return true;
  const before = materialEval(new Chess(fen), move.color);
  const after = materialEval(c, move.color);
  // lost a queen for nothing?
  if (before - after >= 500 && rating >= 1200) {
    // allow if we also capture big
    if (!move.captured || PIECE_VALUE[move.captured] < 500) {
      // check if opponent can recapture free
      const replies = c.moves({ verbose: true });
      for (const r of replies) {
        if (r.to === move.to && r.captured) return false;
      }
    }
  }
  // hanging our piece on destination?
  if (rating >= 1400) {
    const replies = c.moves({ verbose: true });
    for (const r of replies) {
      if (r.captured === move.piece && r.to === move.to) {
        // unprotected or bad trade
        if (!move.captured || PIECE_VALUE[move.captured] < PIECE_VALUE[move.piece] - 50) {
          return false;
        }
      }
    }
  }
  return true;
}

/**
 * Main bot move picker — tournament openings + deep engine for high Elo.
 * Pass historySans when position is loaded from FEN so opening book still works.
 */
export function pickBotMove(
  fen: string,
  config: BotConfig,
  historySans: string[] = [],
): Move | null {
  const chess = new Chess(fen);
  const moves = chess.moves({ verbose: true });
  if (!moves.length) return null;

  const ply = historySans.length || chess.history().length;

  // 1) Opening book (classical / WC theory)
  if (ply < 16) {
    const book = bookMove(fen, config.repertoire, historySans);
    if (book && isSafeEnough(fen, book, config.rating)) {
      // low-rated bots sometimes skip book
      if (config.rating >= 1000 || Math.random() > 0.35) return book;
    }
  }

  // 2) Engine search — cap depth hard so UI never freezes on twin/bot
  const depth = Math.min(
    3,
    config.useDeepEngine
      ? Math.max(depthForRating(config.rating), 2)
      : depthForRating(Math.min(config.rating, 1600)),
  );

  let best: Move | null = null;
  try {
    best = engineMove(fen, depth);
  } catch {
    best = null;
  }

  // 2b) Light style bias (no full NN per candidate — keeps UI smooth)
  if (best && config.rating >= 1000 && moves.length > 2) {
    try {
      const ordered = nnOrderMoves(fen, moves).slice(0, 5);
      for (const m of ordered) {
        if (m.san === best.san) break;
        if (!isSafeEnough(fen, m, config.rating)) continue;
        const styleHit =
          (config.aggression > 0.55 && (m.captured || m.san.includes("+"))) ||
          (config.solidity > 0.55 && m.san.startsWith("O-O")) ||
          (config.style === "aggressive" && m.san.includes("+"));
        if (styleHit && (config.style === "aggressive" || config.style === "twin")) {
          best = m;
          break;
        }
      }
    } catch {
      /* keep engine best */
    }
  }

  // 3) Intentional errors only for weaker bots
  if (config.errorRate > 0 && Math.random() < config.errorRate) {
    const ordered = nnOrderMoves(fen, moves);
    // pick lower-policy move for human-like mistakes
    const weakPool = ordered.slice(Math.min(2, ordered.length - 1));
    for (const m of weakPool) {
      if (m.san === best?.san) continue;
      if (config.rating >= 1600 && !isSafeEnough(fen, m, config.rating)) continue;
      if (config.rating >= 2000 && Math.random() > 0.15) continue;
      return m;
    }
  }

  if (best && isSafeEnough(fen, best, config.rating)) return best;
  if (best) return best;

  // Fallback: NN policy order
  try {
    const ordered = nnOrderMoves(fen, moves);
    if (ordered[0]) return ordered[0];
  } catch {
    /* */
  }
  const scored = moves.map((m) => {
    let s = Math.random() * 5;
    if (m.captured) s += PIECE_VALUE[m.captured];
    if (m.san.includes("#")) s += 100000;
    if (m.san.includes("+")) s += 30;
    if (["e4", "d4", "e5", "d5"].includes(m.to)) s += 15;
    return { m, s };
  });
  scored.sort((a, b) => b.s - a.s);
  return scored[0].m;
}

/** Build twin bot with ML style embedding from sample SAN list (loads NN) */
export function createTwinFromSans(name: string, sans: string[], rating = 1500): BotConfig {
  const emb = styleEmbeddingFromPgnSans(sans);
  return {
    name: `Twin · ${name}`,
    rating,
    style: emb.aggression > 0.55 ? "aggressive" : emb.solidity > 0.55 ? "solid" : "twin",
    errorRate: Math.max(0.05, 0.35 - rating / 5000),
    aggression: emb.aggression,
    solidity: emb.solidity,
    repertoire: sans.slice(0, 12),
    useDeepEngine: rating >= 1200,
    blurb: `ML style: ${emb.label}`,
  };
}
