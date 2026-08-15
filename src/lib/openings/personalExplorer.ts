import { Chess } from "chess.js";
import { openingFromSans } from "@/lib/chess/openingName";
import { listGames, type SavedGame } from "@/lib/storage";

export interface PersonalMoveStat {
  san: string;
  games: number;
  wins: number;
  draws: number;
  losses: number;
  score: number;
}

export interface PersonalLossSpot {
  name: string;
  eco?: string;
  sans: string[];
  losses: number;
  games: number;
}

export interface PersonalExplorerData {
  games: number;
  moves: PersonalMoveStat[];
  repertoire: { name: string; eco?: string; games: number; score: number }[];
  deviations: { expected: string; played: string; count: number }[];
  lossSpots: PersonalLossSpot[];
}

function youSide(g: SavedGame): "w" | "b" | null {
  if (/you/i.test(g.white) || g.mode === "bot" || g.mode === "twin") return "w";
  if (/you/i.test(g.black)) return "b";
  if (g.mode === "pass") return null;
  return "w";
}

function scoreOf(g: SavedGame, side: "w" | "b"): 0 | 0.5 | 1 {
  if (g.result === "1/2-1/2") return 0.5;
  if (g.result === "1-0") return side === "w" ? 1 : 0;
  if (g.result === "0-1") return side === "b" ? 1 : 0;
  return 0.5;
}

function playSans(sans: string[]) {
  const c = new Chess();
  for (const s of sans) {
    try {
      c.move(s);
    } catch {
      break;
    }
  }
  return c;
}

/** Stats for the position after `path` SAN moves, from the user's games only. */
export function personalAt(path: string[], maxGames = 80): PersonalExplorerData {
  const games = listGames().slice(0, maxGames);
  const target = playSans(path).fen().split(" ").slice(0, 4).join(" ");
  const moveMap = new Map<string, PersonalMoveStat>();
  const openingMap = new Map<string, { name: string; eco?: string; games: number; score: number }>();
  const lossMap = new Map<string, PersonalLossSpot>();
  const firstChoice = new Map<string, number>();
  let n = 0;

  for (const g of games) {
    const side = youSide(g);
    if (!side) continue;
    const chess = new Chess();
    try {
      chess.loadPgn(g.pgn, { strict: false } as never);
    } catch {
      continue;
    }
    const sans = chess.history();
    const op = openingFromSans(sans.slice(0, 12));
    const sc = scoreOf(g, side);
    const ok = openingMap.get(op.name) || { name: op.name, eco: op.eco, games: 0, score: 0 };
    ok.games += 1;
    ok.score += sc;
    openingMap.set(op.name, ok);

    if (sc === 0 && sans.length >= 6) {
      const key = op.name;
      const spot = lossMap.get(key) || {
        name: op.name,
        eco: op.eco,
        sans: sans.slice(0, 8),
        losses: 0,
        games: 0,
      };
      spot.losses += 1;
      spot.games += 1;
      lossMap.set(key, spot);
    } else if (lossMap.has(op.name)) {
      lossMap.get(op.name)!.games += 1;
    }

    const walk = new Chess();
    let matched = path.length === 0;
    for (let i = 0; i < sans.length; i++) {
      const fenKey = walk.fen().split(" ").slice(0, 4).join(" ");
      if (fenKey === target) {
        matched = true;
        const next = sans[i];
        const row = moveMap.get(next) || {
          san: next,
          games: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          score: 0,
        };
        row.games += 1;
        if (sc === 1) row.wins += 1;
        else if (sc === 0.5) row.draws += 1;
        else row.losses += 1;
        row.score += sc;
        moveMap.set(next, row);
        firstChoice.set(next, (firstChoice.get(next) || 0) + 1);
        n += 1;
        break;
      }
      try {
        walk.move(sans[i]);
      } catch {
        break;
      }
    }
    void matched;
  }

  const moves = [...moveMap.values()]
    .map((m) => ({ ...m, score: Math.round((m.score / Math.max(1, m.games)) * 1000) / 10 }))
    .sort((a, b) => b.games - a.games);

  const book = moves[0]?.san;
  const deviations = book
    ? moves
        .slice(1, 6)
        .map((m) => ({ expected: book, played: m.san, count: m.games }))
        .filter((d) => d.count > 0)
    : [];

  return {
    games: n,
    moves,
    repertoire: [...openingMap.values()]
      .map((o) => ({ ...o, score: Math.round((o.score / Math.max(1, o.games)) * 1000) / 10 }))
      .sort((a, b) => b.games - a.games)
      .slice(0, 10),
    deviations,
    lossSpots: [...lossMap.values()]
      .filter((s) => s.losses >= 1)
      .sort((a, b) => b.losses - a.losses)
      .slice(0, 6),
  };
}
