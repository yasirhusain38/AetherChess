/**
 * Convert reviewed-game mistakes into personal tactics puzzles.
 * Hooks into the same review pipeline (grades from classify / full review).
 */
import { Chess } from "chess.js";
import type { Puzzle } from "@/lib/puzzles";
import { listGames, type SavedGame } from "@/lib/storage";
import { classifyGame } from "@/lib/chess/analysis";

const KEY = "aether.personalPuzzles.v1";
const RATING_KEY = "aether.puzzleRating.v1";

export type PersonalPuzzle = Puzzle & {
  sourceGameId?: string;
  motif: string;
  createdAt: number;
  solved?: boolean;
};

export interface PuzzleRatingState {
  rating: number;
  rd: number;
  games: number;
  history: { at: number; rating: number; delta: number }[];
}

export function loadPuzzleRating(): PuzzleRatingState {
  if (typeof window === "undefined") {
    return { rating: 1200, rd: 350, games: 0, history: [] };
  }
  try {
    const raw = localStorage.getItem(RATING_KEY);
    if (!raw) return { rating: 1200, rd: 350, games: 0, history: [] };
    return { rating: 1200, rd: 350, games: 0, history: [], ...JSON.parse(raw) };
  } catch {
    return { rating: 1200, rd: 350, games: 0, history: [] };
  }
}

export function applyPuzzleResult(solved: boolean, puzzleRating = 1200): PuzzleRatingState {
  const cur = loadPuzzleRating();
  const K = cur.games < 30 ? 32 : 16;
  const expected = 1 / (1 + Math.pow(10, (puzzleRating - cur.rating) / 400));
  const score = solved ? 1 : 0;
  const delta = Math.round(K * (score - expected));
  cur.rating = Math.max(400, Math.min(2800, cur.rating + delta));
  cur.rd = Math.max(45, cur.rd * 0.98);
  cur.games += 1;
  cur.history.unshift({ at: Date.now(), rating: cur.rating, delta });
  cur.history = cur.history.slice(0, 60);
  if (typeof window !== "undefined") {
    localStorage.setItem(RATING_KEY, JSON.stringify(cur));
  }
  return cur;
}

export function loadPersonalPuzzles(): PersonalPuzzle[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as PersonalPuzzle[];
  } catch {
    return [];
  }
}

function savePersonalPuzzles(list: PersonalPuzzle[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 500)));
}

/** Map analysis class → motif tag */
function motifFromClass(c: string, san: string): string {
  if (/#/.test(san)) return "Mate";
  if (c === "miss") return "Missed tactic";
  if (c === "blunder" || c === "clown") return "Blunder";
  if (c === "mistake") return "Mistake";
  if (san.includes("x")) return "Capture tactic";
  return "Tactics";
}

/**
 * Harvest puzzles from a single PGN (blunders/mistakes → position before the bad move).
 * Solution = shallow engine best (async path uses engineMove).
 */
export function harvestPuzzlesFromPgn(
  pgn: string,
  gameId?: string,
): PersonalPuzzle[] {
  const out: PersonalPuzzle[] = [];
  try {
    // Lazy require engine only when harvesting
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { engineMove } = require("@/lib/chess/engine") as typeof import("@/lib/chess/engine");
    const summary = classifyGame(pgn);
    const chess = new Chess();
    try {
      chess.loadPgn(pgn, { strict: false } as never);
    } catch {
      return [];
    }
    const verbose = chess.history({ verbose: true });
    chess.reset();

    for (let i = 0; i < summary.moves.length; i++) {
      const m = summary.moves[i];
      const fenBefore = chess.fen();
      const v = verbose[i];
      if (v) {
        try {
          chess.move(v);
        } catch {
          break;
        }
      }
      const bad =
        m.classification === "blunder" ||
        m.classification === "mistake" ||
        m.classification === "miss";
      if (!bad) continue;

      let bestSan: string | null = null;
      try {
        const best = engineMove(fenBefore, 2);
        if (best?.san && best.san !== m.san) bestSan = best.san;
      } catch {
        bestSan = null;
      }
      if (!bestSan) continue;

      const stm = fenBefore.includes(" w ") ? "w" : "b";
      out.push({
        id: `pp_${gameId || "g"}_${i}_${Math.random().toString(36).slice(2, 7)}`,
        fen: fenBefore,
        solutionSan: [bestSan],
        theme: motifFromClass(m.classification, m.san),
        rating: Math.min(2000, 900 + (m.classification === "blunder" ? 200 : 100)),
        sideToMove: stm,
        family: "tactics",
        hint: `You played ${m.san}. Find the stronger idea.`,
        sourceGameId: gameId,
        motif: motifFromClass(m.classification, m.san),
        createdAt: Date.now(),
        solved: false,
      });
    }
  } catch {
    /* */
  }
  return out;
}

/** Scan local games and merge new personal puzzles */
export function rebuildPersonalPuzzleQueue(maxGames = 40): PersonalPuzzle[] {
  const games = listGames().slice(0, maxGames);
  const existing = loadPersonalPuzzles();
  const seen = new Set(existing.map((p) => `${p.fen}|${p.solutionSan[0]}`));
  const merged = [...existing];

  for (const g of games) {
    const harvested = harvestPuzzlesFromPgn(g.pgn, g.id);
    for (const p of harvested) {
      const key = `${p.fen}|${p.solutionSan[0]}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(p);
    }
  }
  // Unsolved first
  merged.sort((a, b) => Number(a.solved) - Number(b.solved) || b.createdAt - a.createdAt);
  savePersonalPuzzles(merged);
  return merged;
}

export function markPersonalPuzzleSolved(id: string) {
  const list = loadPersonalPuzzles();
  const next = list.map((p) => (p.id === id ? { ...p, solved: true } : p));
  savePersonalPuzzles(next);
  const p = list.find((x) => x.id === id);
  if (p) applyPuzzleResult(true, p.rating);
  return next;
}

export function markPersonalPuzzleFailed(id: string) {
  const list = loadPersonalPuzzles();
  const p = list.find((x) => x.id === id);
  if (p) applyPuzzleResult(false, p.rating);
}

export function personalPuzzlesByMotif(motif: string): PersonalPuzzle[] {
  const all = loadPersonalPuzzles().filter((p) => !p.solved);
  if (motif === "All") return all;
  return all.filter((p) => p.motif === motif || p.theme === motif);
}

export function personalMotifs(): string[] {
  const set = new Set(loadPersonalPuzzles().map((p) => p.motif));
  return ["All", ...[...set].sort()];
}

/** Hook after saveGame — call from persist paths */
export function ingestGameForPuzzles(game: SavedGame) {
  const harvested = harvestPuzzlesFromPgn(game.pgn, game.id);
  if (!harvested.length) return;
  const existing = loadPersonalPuzzles();
  const seen = new Set(existing.map((p) => `${p.fen}|${p.solutionSan[0]}`));
  let added = 0;
  for (const p of harvested) {
    const key = `${p.fen}|${p.solutionSan[0]}`;
    if (seen.has(key)) continue;
    existing.unshift(p);
    seen.add(key);
    added++;
  }
  if (added) savePersonalPuzzles(existing);
  return added;
}
