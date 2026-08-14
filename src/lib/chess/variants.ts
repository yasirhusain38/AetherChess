import { Chess, type Move, type Square } from "chess.js";
import { safeChess960Fen } from "./chess960";

export type GameVariant =
  | "standard"
  | "chess960"
  | "threecheck"
  | "kingofthehill"
  | "atomic"
  | "horde"
  | "crazyhouse"
  | "racingkings"
  | "antichess";

export type PocketPiece = "p" | "n" | "b" | "r" | "q";
export type Pocket = Record<PocketPiece, number>;

export const VARIANT_META: Record<
  GameVariant,
  { label: string; short: string; blurb: string }
> = {
  standard: {
    label: "Standard",
    short: "Std",
    blurb: "Classical chess rules.",
  },
  chess960: {
    label: "Chess960",
    short: "960",
    blurb: "Fischer random back-rank — no opening theory dump.",
  },
  threecheck: {
    label: "Three-Check",
    short: "3+",
    blurb: "First to deliver three checks wins.",
  },
  kingofthehill: {
    label: "King of the Hill",
    short: "KOTH",
    blurb: "Get your king to d4/e4/d5/e5 to win.",
  },
  atomic: {
    label: "Atomic",
    short: "Atom",
    blurb: "Captures explode — adjacent non-pawns vanish. Nuke the king.",
  },
  horde: {
    label: "Horde",
    short: "Horde",
    blurb: "White floods the board with pawns. Black plays standard army.",
  },
  crazyhouse: {
    label: "Crazyhouse",
    short: "ZH",
    blurb: "Captured pieces join your pocket — drop them back on empty squares.",
  },
  racingkings: {
    label: "Racing Kings",
    short: "Race",
    blurb: "First king to the 8th rank wins. No opening book.",
  },
  antichess: {
    label: "Antichess",
    short: "Lose",
    blurb: "Captures are forced. Lose all your pieces — or get stalemated — to win.",
  },
};

function emptyPocket(): Pocket {
  return { p: 0, n: 0, b: 0, r: 0, q: 0 };
}

export interface VariantState {
  variant: GameVariant;
  /** Checks delivered by white / black (3-check) */
  checks: { w: number; b: number };
  /** Crazyhouse pockets */
  pocket: { w: Pocket; b: Pocket };
  /** Extra status line */
  note?: string;
}

export function startFenForVariant(variant: GameVariant): string {
  if (variant === "chess960") return safeChess960Fen();
  if (variant === "horde") {
    return "rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w kq - 0 1";
  }
  if (variant === "racingkings") {
    return "8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w - - 0 1";
  }
  return new Chess().fen();
}

export function initialVariantState(variant: GameVariant): VariantState {
  return {
    variant,
    checks: { w: 0, b: 0 },
    pocket: { w: emptyPocket(), b: emptyPocket() },
  };
}

const HILL: Square[] = ["d4", "e4", "d5", "e5"];

function kingSquare(chess: Chess, color: "w" | "b"): Square | null {
  for (const row of chess.board()) {
    for (const p of row) {
      if (p && p.type === "k" && p.color === color) return p.square;
    }
  }
  return null;
}

function adjacentSquares(sq: Square): Square[] {
  const file = sq.charCodeAt(0) - 97;
  const rank = Number(sq[1]) - 1;
  const out: Square[] = [];
  for (let df = -1; df <= 1; df++) {
    for (let dr = -1; dr <= 1; dr++) {
      if (df === 0 && dr === 0) continue;
      const f = file + df;
      const r = rank + dr;
      if (f >= 0 && f < 8 && r >= 0 && r < 8) {
        out.push(`${String.fromCharCode(97 + f)}${r + 1}` as Square);
      }
    }
  }
  return out;
}

/** Apply atomic explosion after a capture on `to` (chess already has the capture applied). */
function applyAtomicExplosion(chess: Chess, to: Square) {
  // Remove capturer on `to` and all adjacent non-pawns (including kings)
  const victims = [to, ...adjacentSquares(to)];
  for (const sq of victims) {
    const p = chess.get(sq);
    if (!p) continue;
    // Pawns only explode if they are the capture square itself (captured piece / capturer)
    if (p.type === "p" && sq !== to) continue;
    chess.remove(sq);
  }
}

export type VariantMoveResult = {
  ok: boolean;
  fen: string;
  san: string;
  from: string;
  to: string;
  state: VariantState;
  /** Game over message */
  ended?: string;
  result?: "1-0" | "0-1" | "1/2-1/2";
};

/**
 * Play a move under variant rules. Uses chess.js for legality of the base move,
 * then applies variant win conditions / explosions.
 */
export function playVariantMove(
  fen: string,
  move: { from: string; to: string; promotion?: string },
  state: VariantState,
): VariantMoveResult {
  const chess = new Chess(fen);
  const mover = chess.turn();

  if (state.variant === "antichess") {
    const all = chess.moves({ verbose: true });
    const caps = all.filter((m) => m.captured);
    const pool = caps.length ? caps : all;
    const allowed = pool.some(
      (m) => m.from === move.from && m.to === move.to,
    );
    if (!allowed) {
      return { ok: false, fen, san: "", from: move.from, to: move.to, state };
    }
  }

  let moved: Move | null = null;
  try {
    moved = chess.move({
      from: move.from,
      to: move.to,
      promotion: (move.promotion as "q") || "q",
    });
  } catch {
    return {
      ok: false,
      fen,
      san: "",
      from: move.from,
      to: move.to,
      state,
    };
  }
  if (!moved) {
    return { ok: false, fen, san: "", from: move.from, to: move.to, state };
  }

  const next: VariantState = {
    ...state,
    checks: { ...state.checks },
    pocket: {
      w: { ...state.pocket.w },
      b: { ...state.pocket.b },
    },
  };

  // --- Crazyhouse: capture goes to pocket ---
  if (state.variant === "crazyhouse" && moved.captured) {
    const cap = moved.captured;
    if (cap === "p" || cap === "n" || cap === "b" || cap === "r" || cap === "q") {
      next.pocket[mover][cap] = (next.pocket[mover][cap] || 0) + 1;
    }
  }

  // --- Atomic ---
  if (state.variant === "atomic" && moved.captured) {
    applyAtomicExplosion(chess, moved.to as Square);
    // If enemy king exploded, win
    const enemy: "w" | "b" = mover === "w" ? "b" : "w";
    if (!kingSquare(chess, enemy)) {
      return {
        ok: true,
        fen: chess.fen(),
        san: moved.san + "💥",
        from: moved.from,
        to: moved.to,
        state: next,
        ended: mover === "w" ? "White wins by atomic explosion!" : "Black wins by atomic explosion!",
        result: mover === "w" ? "1-0" : "0-1",
      };
    }
    // If own king exploded somehow (shouldn't with normal rules), lose
    if (!kingSquare(chess, mover)) {
      return {
        ok: true,
        fen: chess.fen(),
        san: moved.san + "💥",
        from: moved.from,
        to: moved.to,
        state: next,
        ended: mover === "w" ? "White exploded their king!" : "Black exploded their king!",
        result: mover === "w" ? "0-1" : "1-0",
      };
    }
  }

  // --- Three-check ---
  if (state.variant === "threecheck") {
    if (chess.inCheck()) {
      next.checks[mover] += 1;
    }
    if (next.checks[mover] >= 3) {
      return {
        ok: true,
        fen: chess.fen(),
        san: moved.san,
        from: moved.from,
        to: moved.to,
        state: next,
        ended: `${mover === "w" ? "White" : "Black"} wins by three checks!`,
        result: mover === "w" ? "1-0" : "0-1",
      };
    }
  }

  // --- Racing Kings: first king to 8th rank ---
  if (state.variant === "racingkings") {
    const ksq = kingSquare(chess, mover);
    if (ksq && ksq.endsWith("8")) {
      return {
        ok: true,
        fen: chess.fen(),
        san: moved.san,
        from: moved.from,
        to: moved.to,
        state: next,
        ended: `${mover === "w" ? "White" : "Black"} wins the race!`,
        result: mover === "w" ? "1-0" : "0-1",
      };
    }
  }

  // --- Antichess: empty army or no legal (forced) moves = win ---
  if (state.variant === "antichess") {
    const enemy: "w" | "b" = mover === "w" ? "b" : "w";
    const enemyPieces = chess
      .board()
      .flat()
      .filter((p) => p && p.color === enemy);
    if (enemyPieces.length === 0) {
      return {
        ok: true,
        fen: chess.fen(),
        san: moved.san,
        from: moved.from,
        to: moved.to,
        state: next,
        ended: `${mover === "w" ? "White" : "Black"} takes the last piece — antichess win!`,
        result: mover === "w" ? "1-0" : "0-1",
      };
    }
    const replies = chess.moves({ verbose: true });
    const replyCaps = replies.filter((m) => m.captured);
    const legal = replyCaps.length ? replyCaps : replies;
    if (legal.length === 0) {
      return {
        ok: true,
        fen: chess.fen(),
        san: moved.san,
        from: moved.from,
        to: moved.to,
        state: next,
        ended: `${enemy === "w" ? "White" : "Black"} has no moves — antichess win for ${mover === "w" ? "White" : "Black"}!`,
        result: mover === "w" ? "1-0" : "0-1",
      };
    }
    return {
      ok: true,
      fen: chess.fen(),
      san: moved.san,
      from: moved.from,
      to: moved.to,
      state: next,
    };
  }

  // --- King of the Hill ---
  if (state.variant === "kingofthehill") {
    const ksq = kingSquare(chess, mover);
    if (ksq && HILL.includes(ksq)) {
      return {
        ok: true,
        fen: chess.fen(),
        san: moved.san,
        from: moved.from,
        to: moved.to,
        state: next,
        ended: `${mover === "w" ? "White" : "Black"} reaches the hill!`,
        result: mover === "w" ? "1-0" : "0-1",
      };
    }
  }

  // Standard terminal (checkmate / draw) for all variants that still use chess.js terminals
  if (state.variant !== "atomic") {
    if (chess.isCheckmate()) {
      return {
        ok: true,
        fen: chess.fen(),
        san: moved.san,
        from: moved.from,
        to: moved.to,
        state: next,
        ended:
          chess.turn() === "w"
            ? "Checkmate! Black wins."
            : "Checkmate! White wins.",
        result: chess.turn() === "w" ? "0-1" : "1-0",
      };
    }
  } else {
    // Atomic: checkmate still counts if king is attacked and no escape
    if (chess.isCheckmate()) {
      return {
        ok: true,
        fen: chess.fen(),
        san: moved.san,
        from: moved.from,
        to: moved.to,
        state: next,
        ended:
          chess.turn() === "w"
            ? "Checkmate! Black wins."
            : "Checkmate! White wins.",
        result: chess.turn() === "w" ? "0-1" : "1-0",
      };
    }
  }

  if (chess.isDraw()) {
    let ended = "Draw.";
    if (chess.isStalemate()) ended = "Draw by stalemate.";
    else if (chess.isThreefoldRepetition()) ended = "Draw by threefold repetition.";
    else if (chess.isInsufficientMaterial()) ended = "Draw — insufficient material.";
    else if (chess.isDrawByFiftyMoves()) ended = "Draw by fifty-move rule.";
    return {
      ok: true,
      fen: chess.fen(),
      san: moved.san,
      from: moved.from,
      to: moved.to,
      state: next,
      ended,
      result: "1/2-1/2",
    };
  }

  return {
    ok: true,
    fen: chess.fen(),
    san: moved.san,
    from: moved.from,
    to: moved.to,
    state: next,
  };
}

/** Drop a pocket piece onto an empty square (Crazyhouse). */
export function dropVariantPiece(
  fen: string,
  piece: PocketPiece,
  to: string,
  state: VariantState,
): VariantMoveResult {
  if (state.variant !== "crazyhouse") {
    return { ok: false, fen, san: "", from: "", to, state };
  }
  const chess = new Chess(fen);
  const mover = chess.turn();
  const pocket = state.pocket[mover];
  if (!pocket[piece] || pocket[piece] <= 0) {
    return { ok: false, fen, san: "", from: "", to, state };
  }
  // Pawns cannot drop on rank 1 or 8
  if (piece === "p" && (to[1] === "1" || to[1] === "8")) {
    return { ok: false, fen, san: "", from: "", to, state };
  }
  if (chess.get(to as Square)) {
    return { ok: false, fen, san: "", from: "", to, state };
  }

  try {
    chess.put({ type: piece, color: mover }, to as Square);
  } catch {
    return { ok: false, fen, san: "", from: "", to, state };
  }

  // After drop, switch turn manually via FEN
  const parts = chess.fen().split(" ");
  parts[1] = mover === "w" ? "b" : "w";
  // clear en passant
  parts[3] = "-";
  // halfmove clock
  parts[4] = "0";
  if (parts[1] === "w") {
    parts[5] = String(Number(parts[5] || 1) + 1);
  }
  let nextFen = parts.join(" ");
  try {
    // validate fen loadable
    new Chess(nextFen);
  } catch {
    return { ok: false, fen, san: "", from: "", to, state };
  }

  // Illegal if leaves own king in check — simulate
  const probe = new Chess(nextFen);
  // Wait - after drop we already switched turn, so inCheck is opponent to move.
  // Check if mover is in check on position BEFORE turn switch
  const beforeSwitch = chess.fen().split(" ");
  beforeSwitch[1] = mover;
  try {
    const ownView = new Chess(
      (() => {
        const c2 = new Chess(fen);
        c2.put({ type: piece, color: mover }, to as Square);
        return c2.fen();
      })(),
    );
    // side to move is still mover in this fen... after put turn is still mover
    // if opponent could capture king... chess.inCheck() checks if side-to-move is in check
    // We need: after drop, is mover's king attacked? Side to move should be opponent for attack check.
    // Easiest: load position with opponent to move and see if king of mover is attackable —
    // chess.js isCheck for side to move. So set STM to mover and call inCheck.
    if (ownView.inCheck()) {
      return { ok: false, fen, san: "", from: "", to, state };
    }
  } catch {
    return { ok: false, fen, san: "", from: "", to, state };
  }

  // rebuild legal next fen with turn flipped
  {
    const c3 = new Chess(fen);
    c3.put({ type: piece, color: mover }, to as Square);
    const p = c3.fen().split(" ");
    p[1] = mover === "w" ? "b" : "w";
    p[3] = "-";
    p[4] = "0";
    if (p[1] === "w") p[5] = String(Number(p[5] || 1) + 1);
    nextFen = p.join(" ");
  }

  const next: VariantState = {
    ...state,
    checks: { ...state.checks },
    pocket: {
      w: { ...state.pocket.w },
      b: { ...state.pocket.b },
    },
  };
  next.pocket[mover][piece] -= 1;

  const san = `${piece.toUpperCase()}@${to}`;
  const after = new Chess(nextFen);

  if (state.variant === "crazyhouse" && after.inCheck()) {
    // three-check doesn't apply; checkmate possible
  }
  if (after.isCheckmate()) {
    return {
      ok: true,
      fen: nextFen,
      san,
      from: "",
      to,
      state: next,
      ended:
        after.turn() === "w"
          ? "Checkmate! Black wins."
          : "Checkmate! White wins.",
      result: after.turn() === "w" ? "0-1" : "1-0",
    };
  }

  return {
    ok: true,
    fen: nextFen,
    san,
    from: "",
    to,
    state: next,
  };
}

export function pocketList(pocket: Pocket): { type: PocketPiece; n: number }[] {
  return (["q", "r", "b", "n", "p"] as PocketPiece[])
    .map((type) => ({ type, n: pocket[type] || 0 }))
    .filter((x) => x.n > 0);
}

export function variantStatusLine(state: VariantState): string {
  if (state.variant === "threecheck") {
    return `Checks · W ${state.checks.w}/3 · B ${state.checks.b}/3`;
  }
  if (state.variant === "kingofthehill") {
    return "Hill squares: d4 e4 d5 e5";
  }
  if (state.variant === "atomic") {
    return "Atomic — captures explode adjacent non-pawns";
  }
  if (state.variant === "horde") {
    return "Horde — White pawns flood · Black army";
  }
  if (state.variant === "chess960") {
    return "Chess960 starting position";
  }
  if (state.variant === "racingkings") {
    return "Race — first king to the 8th rank wins";
  }
  if (state.variant === "antichess") {
    return "Antichess — captures forced · lose your army to win";
  }
  if (state.variant === "crazyhouse") {
    const fmt = (p: Pocket) =>
      pocketList(p)
        .map((x) => `${x.type.toUpperCase()}×${x.n}`)
        .join(" ") || "—";
    return `Pockets · W ${fmt(state.pocket.w)} · B ${fmt(state.pocket.b)}`;
  }
  return "";
}
