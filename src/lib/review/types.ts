/** Chessigma-style move quality grades */
export type SigmaGrade =
  | "sigma"
  | "awesome"
  | "best"
  | "excellent"
  | "good"
  | "book"
  | "strange"
  | "inaccuracy"
  | "mistake"
  | "bad"
  | "miss"
  | "clown";

export interface ReviewMove {
  ply: number;
  san: string;
  uci: string;
  from: string;
  to: string;
  color: "w" | "b";
  fenBefore: string;
  fenAfter: string;
  /** Eval after move, white POV centipawns */
  evalCp: number;
  /** Eval before move, white POV */
  evalBeforeCp: number;
  /** Loss from best move in cp (mover POV) */
  cpl: number;
  grade: SigmaGrade;
  bestMoveUci: string | null;
  bestMoveSan: string | null;
  /** PV from position before the played move */
  pv: string[];
  isBook: boolean;
  clockMs?: number;
  timeSpentMs?: number;
  comment: string;
  phase: "opening" | "middlegame" | "endgame";
}

export interface PhaseStats {
  accuracy: number;
  cplAvg: number;
  moves: number;
}

export interface PlayerReport {
  name: string;
  rating: number | null;
  accuracy: number;
  gameRating: number;
  counts: Partial<Record<SigmaGrade, number>>;
  opening: PhaseStats;
  middlegame: PhaseStats;
  endgame: PhaseStats;
  clock?: string;
}

export interface GameReviewResult {
  id: string;
  pgn: string;
  white: PlayerReport;
  black: PlayerReport;
  result: string;
  openingName: string;
  eco?: string;
  moves: ReviewMove[];
  /** Eval series white POV after each ply (includes start 0) */
  evalGraph: number[];
  timeSeries: { ply: number; whiteMs: number; blackMs: number }[];
  analyzedDepth: number;
  coachSummary: string;
  coachBullets: string[];
  createdAt: number;
}

export type ReviewTab = "report" | "analysis" | "insights";
export type ReviewStatus = "idle" | "loading-engine" | "analyzing" | "ready" | "error";

export interface Arrow {
  from: string;
  to: string;
  color: string;
}
