import { Chess } from "chess.js";
import {
  accuracyFromCpls,
  commentForGrade,
  gameRatingFromAccuracy,
  gradeFromCpl,
  phaseOfPly,
} from "./classify";
import type { GameReviewResult, PlayerReport, ReviewMove, SigmaGrade } from "./types";
import {
  getStockfish,
  toWhiteCp,
  type EngineInfo,
} from "@/lib/engine/stockfishClient";
import { parseClkRemaining, spentFromRemaining } from "@/lib/review/timeIntel";

export interface AnalyzeProgress {
  ply: number;
  total: number;
  percent: number;
  message: string;
}

const OPENING_BOOK = new Set([
  "e2e4",
  "e7e5",
  "g1f3",
  "b8c6",
  "f1b5",
  "f1c4",
  "d2d4",
  "d7d5",
  "c2c4",
  "g8f6",
  "c7c5",
  "e7e6",
  "c7c6",
  "d7d6",
  "g2g3",
  "b1c3",
  "g8f6",
]);

function parseHeaders(pgn: string) {
  const get = (k: string) => pgn.match(new RegExp(`\\[${k} "([^"]*)"\\]`, "i"))?.[1];
  return {
    white: get("White") || "White",
    black: get("Black") || "Black",
    whiteElo: num(get("WhiteElo")),
    blackElo: num(get("BlackElo")),
    result: get("Result") || "*",
    opening: get("Opening") || get("ECOUrl") || "Unknown opening",
    eco: get("ECO"),
    whiteClock: get("TimeControl") || undefined,
  };
}

function num(s?: string) {
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function uciOf(from: string, to: string, promo?: string | null) {
  return `${from}${to}${promo || ""}`;
}

function playerReport(
  name: string,
  rating: number | null,
  moves: ReviewMove[],
  color: "w" | "b",
): PlayerReport {
  const mine = moves.filter((m) => m.color === color);
  const cpls = mine.map((m) => m.cpl);
  const accuracy = accuracyFromCpls(cpls);
  const counts: Partial<Record<SigmaGrade, number>> = {};
  for (const m of mine) {
    counts[m.grade] = (counts[m.grade] ?? 0) + 1;
  }
  const phase = (p: ReviewMove["phase"]) => {
    const subset = mine.filter((m) => m.phase === p);
    return {
      accuracy: accuracyFromCpls(subset.map((m) => m.cpl)),
      cplAvg: subset.length
        ? Math.round(subset.reduce((a, m) => a + m.cpl, 0) / subset.length)
        : 0,
      moves: subset.length,
    };
  };
  return {
    name,
    rating,
    accuracy,
    gameRating: gameRatingFromAccuracy(accuracy, rating),
    counts,
    opening: phase("opening"),
    middlegame: phase("middlegame"),
    endgame: phase("endgame"),
  };
}

function coachText(white: PlayerReport, black: PlayerReport, moves: ReviewMove[]): {
  summary: string;
  bullets: string[];
} {
  const winner =
    white.accuracy > black.accuracy + 3
      ? white.name
      : black.accuracy > white.accuracy + 3
        ? black.name
        : null;
  const clowns = moves.filter((m) => m.grade === "clown" || m.grade === "bad");
  const sigmas = moves.filter((m) => m.grade === "sigma" || m.grade === "awesome");
  const summary = winner
    ? `${winner} played cleaner chess (${Math.max(white.accuracy, black.accuracy)}% accuracy). Focus on the big swings — that's where rating is won.`
    : `A close accuracy battle (${white.accuracy}% vs ${black.accuracy}%). Review every Strange and Bad move — small leaks add up.`;
  const bullets = [
    sigmas[0]
      ? `Highlight: ${sigmas[0].san} was graded ${sigmas[0].grade === "sigma" ? "Sigma" : "Awesome"}.`
      : "No Sigma finds this game — look for forcing tactics next time.",
    clowns[0]
      ? `Critical error: ${clowns[0].color === "w" ? white.name : black.name}'s ${clowns[0].san} (${clowns[0].grade}).`
      : "No clown blunders — solid discipline.",
    `Opening accuracy W/B: ${white.opening.accuracy}% / ${black.opening.accuracy}%.`,
    `Endgame accuracy W/B: ${white.endgame.accuracy}% / ${black.endgame.accuracy}%.`,
  ];
  return { summary, bullets };
}

/**
 * Full game analysis with Stockfish 18.
 * depth default 14 for speed; increase for deeper.
 */
export async function analyzeGamePgn(
  pgn: string,
  opts: {
    depth?: number;
    onProgress?: (p: AnalyzeProgress) => void;
  } = {},
): Promise<GameReviewResult> {
  const depth = opts.depth ?? 14;
  const headers = parseHeaders(pgn);
  const chess = new Chess();
  try {
    chess.loadPgn(pgn, { strict: false } as never);
  } catch {
    /* partial */
  }
  const history = chess.history({ verbose: true });
  chess.reset();
  const clkRemain = parseClkRemaining(pgn);
  const clkSpent = clkRemain.length >= Math.min(6, history.length) ? spentFromRemaining(clkRemain) : [];

  const sf = getStockfish();
  opts.onProgress?.({
    ply: 0,
    total: history.length,
    percent: 2,
    message: "Warming up the engine…",
  });
  await sf.init();

  const moves: ReviewMove[] = [];
  const evalGraph: number[] = [0];
  let prevWhiteCp = 0;

  // Initial position eval
  try {
    const root = await sf.analyzeFen(chess.fen(), { depth: Math.min(12, depth) });
    prevWhiteCp = toWhiteCp(root.scoreCp, root.mate, chess.turn());
    evalGraph[0] = prevWhiteCp;
  } catch {
    prevWhiteCp = 0;
  }

  for (let i = 0; i < history.length; i++) {
    const fenBefore = chess.fen();
    const side = chess.turn();
    opts.onProgress?.({
      ply: i + 1,
      total: history.length,
      percent: Math.round(((i + 1) / Math.max(1, history.length)) * 100),
      message: `Analyzing move ${i + 1}/${history.length}…`,
    });

    let info: EngineInfo;
    try {
      info = await sf.analyzeFen(fenBefore, { depth });
    } catch {
      info = {
        depth: 0,
        multipv: 1,
        scoreCp: 0,
        mate: null,
        pv: [],
        nodes: 0,
        nps: 0,
        lines: [],
      };
    }

    const bestWhiteCp = toWhiteCp(info.scoreCp, info.mate, side);
    const bestUci = info.pv[0] || null;
    let bestSan: string | null = null;
    if (bestUci && bestUci.length >= 4) {
      try {
        const c2 = new Chess(fenBefore);
        const mv = c2.move({
          from: bestUci.slice(0, 2),
          to: bestUci.slice(2, 4),
          promotion: (bestUci[4] as "q") || undefined,
        });
        bestSan = mv?.san ?? null;
      } catch {
        bestSan = null;
      }
    }

    const played = history[i];
    const playedUci = uciOf(played.from, played.to, played.promotion);
    const isBestMove = bestUci === playedUci;

    chess.move(played);
    const fenAfter = chess.fen();

    // PERF: skip second engine search when played move was best (major speedup).
    // Only re-search after inaccuracies / non-best moves.
    let afterWhiteCp = bestWhiteCp;
    if (!isBestMove) {
      try {
        const after = await sf.analyzeFen(fenAfter, {
          depth: Math.max(10, depth - 4),
        });
        afterWhiteCp = toWhiteCp(after.scoreCp, after.mate, chess.turn());
      } catch {
        afterWhiteCp = bestWhiteCp;
      }
    }
    evalGraph.push(afterWhiteCp);

    // CPL from mover POV: how much worse than best
    const playedGain = side === "w" ? afterWhiteCp - prevWhiteCp : prevWhiteCp - afterWhiteCp;
    const bestGain = side === "w" ? bestWhiteCp - prevWhiteCp : prevWhiteCp - bestWhiteCp;
    const cpl = isBestMove ? 0 : Math.max(0, Math.round(bestGain - playedGain));

    const isBook = i < 12 && (OPENING_BOOK.has(playedUci) || i < 6);
    const isBest = isBestMove || cpl <= 8;
    const isSacrifice =
      Boolean(played.captured) &&
      ["q", "r"].includes(played.piece) === false &&
      played.captured === "q";
    const wasWinning = Math.abs(prevWhiteCp) > 200 && (side === "w" ? prevWhiteCp > 0 : prevWhiteCp < 0);

    const grade = gradeFromCpl(cpl, {
      isBook: isBook && cpl < 40,
      isBest,
      isSacrifice,
      wasWinning,
      missedMate: info.mate != null && info.mate > 0 && cpl > 100,
    });

    const phase = phaseOfPly(i, history.length);
    moves.push({
      ply: i,
      san: played.san,
      uci: playedUci,
      from: played.from,
      to: played.to,
      color: played.color as "w" | "b",
      fenBefore,
      fenAfter,
      evalCp: afterWhiteCp,
      evalBeforeCp: prevWhiteCp,
      cpl,
      grade,
      bestMoveUci: bestUci,
      bestMoveSan: bestSan,
      pv: info.pv.slice(0, 8),
      isBook: grade === "book",
      comment: commentForGrade(grade, played.san),
      phase,
      timeSpentMs: clkSpent[i] ?? undefined,
    });

    prevWhiteCp = afterWhiteCp;
  }

  const white = playerReport(headers.white, headers.whiteElo, moves, "w");
  const black = playerReport(headers.black, headers.blackElo, moves, "b");
  const coach = coachText(white, black, moves);

  return {
    id: `rev_${Date.now().toString(36)}`,
    pgn,
    white,
    black,
    result: headers.result,
    openingName: headers.opening,
    eco: headers.eco,
    moves,
    evalGraph,
    timeSeries: moves.map((m) => ({
      ply: m.ply,
      whiteMs: m.color === "w" ? m.timeSpentMs || 0 : 0,
      blackMs: m.color === "b" ? m.timeSpentMs || 0 : 0,
    })),
    analyzedDepth: depth,
    coachSummary: coach.summary,
    coachBullets: coach.bullets,
    createdAt: Date.now(),
  };
}

/** Fast offline fallback when WASM fails */
export async function analyzeGamePgnFallback(pgn: string): Promise<GameReviewResult> {
  const { classifyGame } = await import("@/lib/chess/analysis");
  const headers = parseHeaders(pgn);
  const summary = classifyGame(pgn);
  const chess = new Chess();
  try {
    chess.loadPgn(pgn, { strict: false } as never);
  } catch {
    /* */
  }
  const verbose = chess.history({ verbose: true });
  chess.reset();
  const clkRemainFb = parseClkRemaining(pgn);
  const clkSpentFb =
    clkRemainFb.length >= Math.min(6, verbose.length) ? spentFromRemaining(clkRemainFb) : [];
  const moves: ReviewMove[] = [];
  const evalGraph = [0];
  const mapGrade = (c: string): SigmaGrade => {
    const m: Record<string, SigmaGrade> = {
      brilliant: "sigma",
      great: "awesome",
      best: "best",
      excellent: "excellent",
      good: "good",
      book: "book",
      inaccuracy: "strange",
      mistake: "mistake",
      blunder: "clown",
      miss: "miss",
    };
    return m[c] || "good";
  };

  summary.moves.forEach((m, i) => {
    const fenBefore = chess.fen();
    const v = verbose[i];
    if (v) chess.move(v);
    const fenAfter = chess.fen();
    const grade = mapGrade(m.classification);
    const cpl =
      grade === "clown"
        ? 400
        : grade === "bad" || grade === "mistake"
          ? 180
          : grade === "strange"
            ? 40
            : 5;
    moves.push({
      ply: i,
      san: m.san,
      uci: v ? uciOf(v.from, v.to, v.promotion) : "",
      from: m.from,
      to: m.to,
      color: m.color,
      fenBefore,
      fenAfter,
      evalCp: m.evalAfter ?? 0,
      evalBeforeCp: m.evalBefore ?? 0,
      cpl,
      grade,
      bestMoveUci: null,
      bestMoveSan: null,
      pv: [],
      isBook: grade === "book",
      comment: m.comment,
      phase: phaseOfPly(i, summary.moves.length),
      timeSpentMs: clkSpentFb[i],
    });
    evalGraph.push(m.evalAfter ?? 0);
  });

  const white = playerReport(headers.white, headers.whiteElo, moves, "w");
  white.accuracy = summary.accuracyWhite;
  const black = playerReport(headers.black, headers.blackElo, moves, "b");
  black.accuracy = summary.accuracyBlack;
  const coach = coachText(white, black, moves);

  let openingName = headers.opening;
  let eco = headers.eco;
  try {
    const { openingFromSans } = await import("@/lib/chess/openingName");
    const sans = moves.map((m) => m.san);
    const op = openingFromSans(sans);
    if (!openingName || openingName === "Unknown opening") {
      openingName = op.name;
      eco = op.eco ?? eco;
    }
  } catch {
    /* */
  }

  return {
    id: `rev_fb_${Date.now().toString(36)}`,
    pgn,
    white,
    black,
    result: headers.result || summary.result,
    openingName,
    eco,
    moves,
    evalGraph,
    timeSeries: moves.map((m) => ({
      ply: m.ply,
      whiteMs: m.color === "w" ? m.timeSpentMs || 0 : 0,
      blackMs: m.color === "b" ? m.timeSpentMs || 0 : 0,
    })),
    analyzedDepth: 0,
    coachSummary: coach.summary,
    coachBullets: coach.bullets,
    createdAt: Date.now(),
  };
}
