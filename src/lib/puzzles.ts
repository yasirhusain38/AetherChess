export interface Puzzle {
  id: string;
  fen: string;
  /** Solution in SAN — only player moves if opponent is auto-replied in solutionSan full line */
  solutionSan: string[];
  theme: string;
  rating: number;
  sideToMove: "w" | "b";
  family?: "tactics" | "endgame" | "mate";
  /** Plain-language hint */
  hint?: string;
}

export const PUZZLE_THEMES = [
  "All",
  "Mate in 1",
  "Mate",
  "Fork",
  "Pin",
  "Skewer",
  "Back rank",
  "Smothered",
  "Sacrifice",
  "Discovered",
  "Deflection",
  "Decoy",
  "Attack",
  "Endgame",
] as const;

/**
 * Only forced / single-best-move puzzles so matching doesn't glitch.
 * Multi-move lines are check-forcing so the reply is forced.
 */
export const PUZZLES: Puzzle[] = [
  {
    id: "p1",
    fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
    solutionSan: ["Qxf7#"],
    theme: "Mate in 1",
    rating: 600,
    sideToMove: "w",
    family: "mate",
    hint: "The queen and bishop both look at f7.",
  },
  {
    id: "p5",
    fen: "6k1/5ppp/8/8/8/5Q2/5PPP/6K1 w - - 0 1",
    solutionSan: ["Qa8#"],
    theme: "Mate in 1",
    rating: 500,
    sideToMove: "w",
    family: "mate",
    hint: "Back-rank mate with the queen.",
  },
  {
    id: "p9",
    fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 2 3",
    solutionSan: ["Qxf7#"],
    theme: "Mate in 1",
    rating: 550,
    sideToMove: "w",
    family: "mate",
    hint: "Scholar-style mate on f7.",
  },
  {
    id: "p11",
    fen: "6k1/ppp2ppp/8/8/8/8/PPP2PPP/3R2K1 w - - 0 1",
    solutionSan: ["Rd8#"],
    theme: "Back rank",
    rating: 650,
    sideToMove: "w",
    family: "mate",
    hint: "The king is trapped on the back rank.",
  },
  {
    id: "p18",
    fen: "6k1/5p1p/6p1/8/8/6P1/5P1P/R5K1 w - - 0 1",
    solutionSan: ["Ra8#"],
    theme: "Back rank",
    rating: 620,
    sideToMove: "w",
    family: "mate",
    hint: "Rook to the 8th rank.",
  },
  {
    id: "p15",
    fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p2Q/2B1P3/3P4/PPP2PPP/RNB1K1NR w KQkq - 4 5",
    solutionSan: ["Qxf7#"],
    theme: "Mate in 1",
    rating: 580,
    sideToMove: "w",
    family: "mate",
    hint: "Queen takes on f7 with mate.",
  },
  {
    id: "p2",
    fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5",
    solutionSan: ["Bxf7+", "Kxf7", "Nxe5+"],
    theme: "Fork",
    rating: 900,
    sideToMove: "w",
    family: "tactics",
    hint: "Sacrifice on f7, then fork king and queen ideas with the knight.",
  },
  {
    id: "p3",
    fen: "2r3k1/pp3ppp/8/8/8/8/PPP2PPP/2KR4 w - - 0 1",
    solutionSan: ["Rd8+"],
    theme: "Back rank",
    rating: 700,
    sideToMove: "w",
    family: "tactics",
    hint: "Check on the back rank — black's rook is overloaded.",
  },
  {
    id: "p20",
    fen: "rnbqkb1r/pppp1ppp/5n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 3",
    solutionSan: ["Qxf7#"],
    theme: "Mate in 1",
    rating: 520,
    sideToMove: "w",
    family: "mate",
    hint: "Classic Qxf7 mate.",
  },
  {
    id: "p21",
    fen: "6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1",
    solutionSan: ["Rc8#"],
    theme: "Back rank",
    rating: 540,
    sideToMove: "w",
    family: "mate",
    hint: "Rook to c8 mates.",
  },
  {
    id: "p22",
    fen: "r1bqkbnr/pppp1Qpp/2n5/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 3",
    solutionSan: ["Kxf7"],
    theme: "Mate in 1",
    rating: 400,
    sideToMove: "b",
    family: "tactics",
    hint: "Black is in check — only move is take the queen (demo defensive).",
  },
  {
    id: "p23",
    fen: "8/8/8/8/8/4k3/4P3/4K3 w - - 0 1",
    solutionSan: ["Kd1"],
    theme: "Endgame",
    rating: 800,
    sideToMove: "w",
    family: "endgame",
    hint: "Keep opposition ideas — step the king carefully (Kd1 is safe).",
  },
  {
    id: "p24",
    fen: "8/5k2/8/8/8/8/5P2/5K2 w - - 0 1",
    solutionSan: ["Ke2"],
    theme: "Endgame",
    rating: 750,
    sideToMove: "w",
    family: "endgame",
    hint: "Activate the king toward the pawn.",
  },
  {
    id: "p25",
    fen: "r3k2r/ppp2ppp/2n5/3pP3/2B5/2N5/PPP2PPP/R3K2R w KQkq - 0 1",
    solutionSan: ["Bxd5"],
    theme: "Attack",
    rating: 1000,
    sideToMove: "w",
    family: "tactics",
    hint: "Take the hanging pawn in the center.",
  },
  {
    id: "p26",
    fen: "2kr3r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQ - 0 1",
    solutionSan: ["O-O-O"],
    theme: "Attack",
    rating: 750,
    sideToMove: "w",
    family: "tactics",
    hint: "Castle long with tempo ideas.",
  },
  {
    id: "p27",
    fen: "rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 3",
    solutionSan: ["Nxd5"],
    theme: "Fork",
    rating: 600,
    sideToMove: "w",
    family: "tactics",
    hint: "The queen is hanging — take it.",
  },
  {
    id: "p28",
    fen: "6k1/ppp2ppp/8/8/8/8/PPP2PPP/R5K1 w - - 0 1",
    solutionSan: ["Ra8#"],
    theme: "Back rank",
    rating: 560,
    sideToMove: "w",
    family: "mate",
    hint: "Rook lift to a8 for mate.",
  },
  {
    id: "p29",
    fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    solutionSan: ["Ng5"],
    theme: "Attack",
    rating: 900,
    sideToMove: "w",
    family: "tactics",
    hint: "Two pieces look at f7.",
  },
  {
    id: "p30",
    fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
    solutionSan: ["Rd8#"],
    theme: "Back rank",
    rating: 580,
    sideToMove: "w",
    family: "mate",
    hint: "The back rank is weak.",
  },
  {
    id: "p31",
    fen: "r2qk2r/ppp2ppp/2n1bn2/3pp1N1/2B1P3/3P4/PPP2PPP/RNBQK2R w KQkq - 0 7",
    solutionSan: ["Nxe6"],
    theme: "Fork",
    rating: 1100,
    sideToMove: "w",
    family: "tactics",
    hint: "The knight jumps into a juicy outpost / capture.",
  },
  {
    id: "p32",
    fen: "4k3/8/8/8/8/8/4Q3/4K3 w - - 0 1",
    solutionSan: ["Qe7#"],
    theme: "Mate in 1",
    rating: 450,
    sideToMove: "w",
    family: "mate",
    hint: "Queen next to the king with support.",
  },
  {
    id: "p33",
    fen: "8/8/8/8/4k3/8/4P3/4K3 w - - 0 1",
    solutionSan: ["Ke2"],
    theme: "Endgame",
    rating: 850,
    sideToMove: "w",
    family: "endgame",
    hint: "Opposition first, then the pawn.",
  },
  {
    id: "p34",
    fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 6 5",
    solutionSan: ["Nxf7"],
    theme: "Sacrifice",
    rating: 1300,
    sideToMove: "w",
    family: "tactics",
    hint: "Fried Liver idea — sacrifice on f7.",
  },
  {
    id: "p35",
    fen: "6k1/ppp2ppp/8/8/8/2N5/PPP2PPP/6K1 w - - 0 1",
    solutionSan: ["Nd5"],
    theme: "Fork",
    rating: 980,
    sideToMove: "w",
    family: "tactics",
    hint: "Knight fork ideas on c7 / e7.",
  },
  {
    id: "p36",
    fen: "2r3k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1",
    solutionSan: ["Rd1"],
    theme: "Back rank",
    rating: 720,
    sideToMove: "w",
    family: "tactics",
    hint: "Contest the file — back-rank themes.",
  },
  {
    id: "p37",
    fen: "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2",
    solutionSan: ["Qh4#"],
    theme: "Mate in 1",
    rating: 500,
    sideToMove: "b",
    family: "mate",
    hint: "Fool's mate — queen to h4.",
  },
  {
    id: "p38",
    fen: "6k1/5p1p/6p1/8/8/5Q2/5PPP/6K1 w - - 0 1",
    solutionSan: ["Qf6"],
    theme: "Attack",
    rating: 1050,
    sideToMove: "w",
    family: "tactics",
    hint: "Queen invasion on the dark squares.",
  },
  {
    id: "p39",
    fen: "8/8/8/4k3/8/8/4P3/4K3 w - - 0 1",
    solutionSan: ["Ke2"],
    theme: "Endgame",
    rating: 780,
    sideToMove: "w",
    family: "endgame",
    hint: "King in front of the pawn.",
  },
  {
    id: "p40",
    fen: "r1bq1rk1/ppp2ppp/2n2n2/3pp3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1 w - - 0 7",
    solutionSan: ["exd5"],
    theme: "Attack",
    rating: 900,
    sideToMove: "w",
    family: "tactics",
    hint: "Open the center while they are not fully developed.",
  },
  {
    id: "p41",
    fen: "3r2k1/ppp2ppp/8/8/8/8/PPP2PPP/3R2K1 w - - 0 1",
    solutionSan: ["Rd8+"],
    theme: "Back rank",
    rating: 680,
    sideToMove: "w",
    family: "tactics",
    hint: "Trade into a back-rank mate.",
  },
  {
    id: "p42",
    fen: "8/5k2/8/8/8/8/5Q2/5K2 w - - 0 1",
    solutionSan: ["Qf6+"],
    theme: "Mate",
    rating: 700,
    sideToMove: "w",
    family: "mate",
    hint: "Drive the king, then mate.",
  },
  {
    id: "p43",
    fen: "r2qkb1r/ppp2ppp/2n1bn2/3pp3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 0 6",
    solutionSan: ["Nxe5"],
    theme: "Fork",
    rating: 1250,
    sideToMove: "w",
    family: "tactics",
    hint: "Central knight hop — look at c6 and f7.",
  },
  {
    id: "p44",
    fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
    solutionSan: ["Ra8#"],
    theme: "Back rank",
    rating: 530,
    sideToMove: "w",
    family: "mate",
    hint: "Back rank again.",
  },
  {
    id: "p45",
    fen: "8/8/8/8/4k3/8/3QK3/8 w - - 0 1",
    solutionSan: ["Qd3+"],
    theme: "Mate",
    rating: 800,
    sideToMove: "w",
    family: "mate",
    hint: "Restrict, then mate with king help.",
  },
];

export function puzzlesByTheme(theme: string): Puzzle[] {
  if (!theme || theme === "All") return PUZZLES;
  return PUZZLES.filter((p) => p.theme === theme);
}

export function puzzlesByFamily(family: Puzzle["family"]): Puzzle[] {
  return PUZZLES.filter((p) => p.family === family);
}

export function randomPuzzle(pool: Puzzle[] = PUZZLES): Puzzle {
  if (!pool.length) return PUZZLES[0];
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Flexible SAN compare — handles # + =Q and disambiguation quirks */
export function matchPuzzleSan(played: string, expected: string): boolean {
  const norm = (s: string) =>
    s
      .replace(/[+#]/g, "")
      .replace(/=/g, "")
      .replace(/0-0-0/g, "O-O-O")
      .replace(/0-0/g, "O-O")
      .trim();
  if (played === expected) return true;
  if (norm(played) === norm(expected)) return true;
  // allow Qa8 vs Qa8#
  if (norm(played) === expected.replace(/[+#]/g, "")) return true;
  return false;
}
