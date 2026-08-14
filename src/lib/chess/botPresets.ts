/**
 * Lightweight bot metadata — no engine/NN imports.
 * Play lobby can load this without shipping minimax + neural ranking on first paint.
 */

export type BotStyle =
  | "balanced"
  | "aggressive"
  | "solid"
  | "tactical"
  | "beginner"
  | "positional"
  | "worldchamp"
  | "twin";

export interface BotConfig {
  name: string;
  rating: number;
  style: BotStyle;
  /** 0–1: chance to pick a weaker move */
  errorRate: number;
  aggression: number;
  solidity: number;
  repertoire?: string[];
  /** Prefer deep engine (tournament technique) */
  useDeepEngine?: boolean;
  blurb?: string;
}

export function botDelayMs(config: BotConfig, timeLeftMs: number): number {
  if (timeLeftMs < 8_000) return 80 + Math.random() * 180;
  if (config.rating >= 2400) return 450 + Math.random() * 700;
  if (config.rating >= 1800) return 350 + Math.random() * 550;
  if (config.rating >= 1200) return 280 + Math.random() * 400;
  return 200 + Math.random() * 350;
}

function clampError(rating: number) {
  if (rating >= 2400) return 0.01;
  if (rating >= 2000) return 0.03;
  if (rating >= 1600) return 0.08;
  if (rating >= 1200) return 0.18;
  if (rating >= 800) return 0.4;
  return 0.7;
}

/**
 * Honest rating ladder — error rates calibrated so ~300 Elo beats Spark,
 * struggles vs Ember, and loses to Nova+. Quasar+ should crush club players.
 */
export const BOT_PRESETS: Record<string, BotConfig> = {
  spark: {
    name: "Spark",
    rating: 400,
    style: "beginner",
    errorRate: 0.78,
    aggression: 0.25,
    solidity: 0.15,
    blurb: "Hangs pieces. Good for absolute beginners (~300–500).",
  },
  ember: {
    name: "Ember",
    rating: 800,
    style: "balanced",
    errorRate: 0.42,
    aggression: 0.4,
    solidity: 0.35,
    blurb: "Knows basics, still blunders. (~700–900)",
  },
  nova: {
    name: "Nova",
    rating: 1200,
    style: "tactical",
    errorRate: 0.18,
    aggression: 0.65,
    solidity: 0.45,
    useDeepEngine: true,
    blurb: "Club tactics + neural eval + book. (~1100–1300)",
  },
  aurora: {
    name: "Aurora",
    rating: 1600,
    style: "solid",
    errorRate: 0.08,
    aggression: 0.4,
    solidity: 0.85,
    useDeepEngine: true,
    blurb: "Positional, rare free pieces. (~1500–1700)",
  },
  quasar: {
    name: "Quasar",
    rating: 2000,
    style: "aggressive",
    errorRate: 0.03,
    aggression: 0.75,
    solidity: 0.75,
    useDeepEngine: true,
    blurb: "Tournament openings + deep search. (~1900–2100)",
  },
  magnus: {
    name: "Summit",
    rating: 2400,
    style: "positional",
    errorRate: 0.012,
    aggression: 0.55,
    solidity: 0.9,
    useDeepEngine: true,
    blurb: "Master technique. Very hard. (~2300–2500)",
  },
  oracle: {
    name: "Oracle",
    rating: 2800,
    style: "worldchamp",
    errorRate: 0.004,
    aggression: 0.6,
    solidity: 0.95,
    useDeepEngine: true,
    blurb: "World-championship book + max depth. Near engine.",
  },
  pawnstorm: {
    name: "Pawnstorm",
    rating: 1000,
    style: "aggressive",
    errorRate: 0.28,
    aggression: 0.9,
    solidity: 0.25,
    blurb: "Pushes pawns and attacks — messy, fun (~900–1100).",
  },
  fortress: {
    name: "Fortress",
    rating: 1400,
    style: "solid",
    errorRate: 0.12,
    aggression: 0.2,
    solidity: 0.92,
    useDeepEngine: true,
    blurb: "Endgame-first grinder. Hard to break (~1300–1500).",
  },
  tactician: {
    name: "Tactician",
    rating: 1700,
    style: "tactical",
    errorRate: 0.07,
    aggression: 0.8,
    solidity: 0.5,
    useDeepEngine: true,
    blurb: "Hunts tactics and sacrifices (~1600–1800).",
  },
  endgameowl: {
    name: "Endgame Owl",
    rating: 1900,
    style: "positional",
    errorRate: 0.04,
    aggression: 0.3,
    solidity: 0.9,
    useDeepEngine: true,
    blurb: "Simplifies and converts (~1800–2000).",
  },
};

/** Fast twin factory without loading NN on lobby paint */
export function createTwinBot(name: string, repertoire: string[], rating = 1600): BotConfig {
  const aggression =
    repertoire.filter((s) => s.includes("x") || s.includes("+") || s.includes("#")).length /
    Math.max(1, repertoire.length);
  return {
    name: `Twin · ${name}`,
    rating,
    style: aggression > 0.35 ? "aggressive" : "twin",
    errorRate: clampError(rating),
    aggression: Math.min(0.9, 0.35 + aggression),
    solidity: Math.max(0.35, 0.7 - aggression * 0.4),
    repertoire,
    useDeepEngine: rating >= 1200,
    blurb: `Style DNA from scout sample (${repertoire.length} moves).`,
  };
}
