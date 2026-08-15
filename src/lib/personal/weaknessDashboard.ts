/**
 * Persistent weakness dashboard from local game history.
 * Feeds Supercoach + weekly digest signals.
 */
import { Chess } from "chess.js";
import { classifyGame } from "@/lib/chess/analysis";
import { openingFromSans } from "@/lib/chess/openingName";
import { listGames, type SavedGame } from "@/lib/storage";

export interface PhaseAcc {
  opening: number[];
  middlegame: number[];
  endgame: number[];
}

export interface OpeningStat {
  name: string;
  eco?: string;
  games: number;
  wins: number;
  draws: number;
  losses: number;
  accuracySum: number;
}

export interface WeaknessDashboard {
  gamesAnalyzed: number;
  accuracyTrend: { at: number; white: number; black: number; you?: number }[];
  phase: { opening: number; middlegame: number; endgame: number };
  openings: OpeningStat[];
  topWeaknesses: { label: string; count: number; tip: string }[];
  blunderRate: number;
  lastUpdated: number;
}

function youSide(g: SavedGame): "w" | "b" | null {
  if (/you/i.test(g.white) || g.mode === "bot" || g.mode === "twin") return "w";
  if (/you/i.test(g.black)) return "b";
  if (g.mode === "pass") return null;
  return "w";
}

function resultForYou(g: SavedGame, side: "w" | "b"): "win" | "loss" | "draw" {
  if (g.result === "1/2-1/2") return "draw";
  if (g.result === "1-0") return side === "w" ? "win" : "loss";
  if (g.result === "0-1") return side === "b" ? "win" : "loss";
  return "draw";
}

function phaseOfPly(i: number, n: number): keyof PhaseAcc {
  if (i < 16) return "opening";
  if (i > n * 0.7 || i > 50) return "endgame";
  return "middlegame";
}

export function buildWeaknessDashboard(maxGames = 40): WeaknessDashboard {
  const games = listGames().slice(0, maxGames);
  const phaseBuckets: PhaseAcc = { opening: [], middlegame: [], endgame: [] };
  const accuracyTrend: WeaknessDashboard["accuracyTrend"] = [];
  const openingMap = new Map<string, OpeningStat>();
  const weaknessCount = new Map<string, number>();
  let blunders = 0;
  let movesYou = 0;

  for (const g of games) {
    const side = youSide(g);
    try {
      const summary = classifyGame(g.pgn);
      const chess = new Chess();
      try {
        chess.loadPgn(g.pgn, { strict: false } as never);
      } catch {
        continue;
      }
      const sans = chess.history();
      const op = openingFromSans(sans.slice(0, 12));

      const youAcc =
        side === "w"
          ? summary.accuracyWhite
          : side === "b"
            ? summary.accuracyBlack
            : (summary.accuracyWhite + summary.accuracyBlack) / 2;

      accuracyTrend.push({
        at: g.createdAt,
        white: summary.accuracyWhite,
        black: summary.accuracyBlack,
        you: youAcc,
      });

      if (side) {
        const res = resultForYou(g, side);
        const key = op.name;
        const cur = openingMap.get(key) || {
          name: op.name,
          eco: op.eco,
          games: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          accuracySum: 0,
        };
        cur.games += 1;
        cur.accuracySum += youAcc;
        if (res === "win") cur.wins += 1;
        else if (res === "draw") cur.draws += 1;
        else cur.losses += 1;
        openingMap.set(key, cur);
      }

      summary.moves.forEach((m, i) => {
        if (side && m.color !== side) return;
        movesYou += 1;
        const phase = phaseOfPly(i, summary.moves.length);
        // Approximate phase accuracy from move class
        const score =
          m.classification === "brilliant" ||
          m.classification === "great" ||
          m.classification === "best"
            ? 100
            : m.classification === "excellent" || m.classification === "good" || m.classification === "book"
              ? 90
              : m.classification === "inaccuracy"
                ? 70
                : m.classification === "mistake"
                  ? 40
                  : 15;
        phaseBuckets[phase].push(score);

        if (
          m.classification === "blunder" ||
          m.classification === "miss" ||
          m.classification === "mistake"
        ) {
          blunders += 1;
          const label =
            m.classification === "miss"
              ? "Missed tactics"
              : m.classification === "blunder"
                ? "Blunders"
                : "Mistakes";
          weaknessCount.set(label, (weaknessCount.get(label) || 0) + 1);
          if (phase === "opening") {
            weaknessCount.set("Opening inaccuracy", (weaknessCount.get("Opening inaccuracy") || 0) + 1);
          }
          if (phase === "endgame") {
            weaknessCount.set("Endgame technique", (weaknessCount.get("Endgame technique") || 0) + 1);
          }
        }
      });
    } catch {
      /* skip bad pgn */
    }
  }

  const avg = (arr: number[]) =>
    arr.length ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10 : 0;

  const tips: Record<string, string> = {
    Blunders: "Before every move, scan checks, captures, and threats for both sides.",
    Mistakes: "When ahead, simplify; when behind, create complications with purpose.",
    "Missed tactics": "Train fork/pin/skewer puzzles from your own games daily.",
    "Opening inaccuracy": "Drill your main repertoire lines in Opening Trainer.",
    "Endgame technique": "Practice rook endings and king activity drills.",
  };

  const topWeaknesses = [...weaknessCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, count]) => ({
      label,
      count,
      tip: tips[label] || "Review critical moments after each game.",
    }));

  const openings = [...openingMap.values()]
    .map((o) => ({
      ...o,
      accuracySum: o.games ? Math.round((o.accuracySum / o.games) * 10) / 10 : 0,
    }))
    .sort((a, b) => b.games - a.games)
    .slice(0, 12);

  return {
    gamesAnalyzed: games.length,
    accuracyTrend: accuracyTrend.reverse(),
    phase: {
      opening: avg(phaseBuckets.opening),
      middlegame: avg(phaseBuckets.middlegame),
      endgame: avg(phaseBuckets.endgame),
    },
    openings,
    topWeaknesses,
    blunderRate: movesYou ? Math.round((blunders / movesYou) * 1000) / 10 : 0,
    lastUpdated: Date.now(),
  };
}
