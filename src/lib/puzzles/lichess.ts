import { Chess } from "chess.js";
import type { Puzzle } from "@/lib/puzzles";

type LichessPuzzlePayload = {
  game?: { pgn?: string };
  puzzle?: {
    id?: string;
    rating?: number;
    solution?: string[];
    themes?: string[];
    initialPly?: number;
  };
};

const THEME_MAP: Record<string, string> = {
  mate: "Mate in 1",
  mateIn1: "Mate in 1",
  mateIn2: "Mate",
  fork: "Fork",
  pin: "Pin",
  skewer: "Skewer",
  discoveredAttack: "Discovered",
  deflection: "Deflection",
  sacrifice: "Sacrifice",
  backRankMate: "Back rank",
  smotheredMate: "Smothered",
  endgame: "Endgame",
  attraction: "Decoy",
  hangingPiece: "Attack",
  trappedPiece: "Attack",
};

export function themeFromLichess(themes: string[] = []): string {
  for (const t of themes) {
    if (THEME_MAP[t]) return THEME_MAP[t];
  }
  return themes[0] ? themes[0].replace(/([A-Z])/g, " $1").trim() : "Tactics";
}

export function familyFromTheme(theme: string): Puzzle["family"] {
  const t = theme.toLowerCase();
  if (t.includes("mate")) return "mate";
  if (t.includes("endgame")) return "endgame";
  return "tactics";
}

function playPgnPlies(pgn: string, plies: number): Chess {
  const c = new Chess();
  const tokens = pgn
    .replace(/\{[^}]*\}/g, " ")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\d+\.(\.\.)?/g, " ")
    .trim()
    .split(/\s+/)
    .filter((t) => t && t !== "*" && t !== "1-0" && t !== "0-1" && t !== "1/2-1/2");
  const n = Math.max(0, Math.min(tokens.length, plies));
  for (let i = 0; i < n; i++) {
    try {
      c.move(tokens[i]);
    } catch {
      break;
    }
  }
  return c;
}

function applyUci(chess: Chess, uci: string) {
  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  const promotion = uci[4] as "q" | "r" | "b" | "n" | undefined;
  return chess.move({ from, to, promotion: promotion || undefined });
}

export function puzzleFromLichess(data: LichessPuzzlePayload): Puzzle | null {
  const pgn = data.game?.pgn || "";
  const pz = data.puzzle;
  if (!pgn || !pz?.solution?.length) return null;
  const initialPly = typeof pz.initialPly === "number" ? pz.initialPly : 0;
  const board = playPgnPlies(pgn, initialPly);
  const fen = board.fen();
  const solutionSan: string[] = [];
  for (const uci of pz.solution) {
    try {
      const m = applyUci(board, uci);
      if (!m) break;
      solutionSan.push(m.san);
    } catch {
      break;
    }
  }
  if (!solutionSan.length) return null;
  const theme = themeFromLichess(pz.themes);
  return {
    id: `lichess-${pz.id || "x"}`,
    fen,
    solutionSan,
    theme,
    rating: pz.rating || 1500,
    sideToMove: fen.split(" ")[1] === "b" ? "b" : "w",
    family: familyFromTheme(theme),
    hint: `Theme: ${theme}. Find the tactic.`,
  };
}
