import { bumpStorageEpoch, getSettings } from "@/lib/storage";
import { lsGet, lsSet } from "@/lib/storage/scope";
import { updateGlicko2 } from "@/lib/chess/glicko2";

const RATINGS_KEY = "aether.ratings.v1";

export type TcCategory =
  | "bullet"
  | "blitz"
  | "rapid"
  | "classical"
  | "daily"
  | "tactics"
  | "calculation"
  | "endgame";

export interface RatingState {
  rating: number;
  rd: number;
  games: number;
  peak: number;
}

export interface RatingsBag {
  bullet: RatingState;
  blitz: RatingState;
  rapid: RatingState;
  classical: RatingState;
  daily: RatingState;
  tactics: RatingState;
  calculation: RatingState;
  endgame: RatingState;
  history: { at: number; category: TcCategory; rating: number; delta: number; opp: string }[];
}

const DEFAULT_STATE: RatingState = { rating: 1200, rd: 350, games: 0, peak: 1200 };

function defaultBag(): RatingsBag {
  return {
    bullet: { ...DEFAULT_STATE },
    blitz: { ...DEFAULT_STATE },
    rapid: { ...DEFAULT_STATE },
    classical: { ...DEFAULT_STATE },
    daily: { ...DEFAULT_STATE },
    tactics: { ...DEFAULT_STATE },
    calculation: { ...DEFAULT_STATE },
    endgame: { ...DEFAULT_STATE },
    history: [],
  };
}

export function getRatings(): RatingsBag {
  if (typeof window === "undefined") return defaultBag();
  try {
    const raw = lsGet(RATINGS_KEY);
    if (!raw) return defaultBag();
    return { ...defaultBag(), ...JSON.parse(raw) };
  } catch {
    return defaultBag();
  }
}

function saveRatings(bag: RatingsBag) {
  if (typeof window === "undefined") return;
  lsSet(RATINGS_KEY, JSON.stringify(bag));
  bumpStorageEpoch();
}

/** Glicko-2 single-game update against an opponent rating (RD assumed 80 if unknown). */
export function applyGameResult(opts: {
  category: TcCategory;
  oppRating: number;
  score: 0 | 0.5 | 1;
  oppName: string;
  oppRd?: number;
}) {
  const bag = getRatings();
  const cur = { ...bag[opts.category] };
  const before = cur.rating;
  const next = updateGlicko2(
    { rating: cur.rating, rd: cur.rd || 350, vol: 0.06 },
    { rating: opts.oppRating, rd: opts.oppRd ?? 80, vol: 0.06 },
    opts.score,
  );
  const delta = next.rating - before;
  cur.rating = next.rating;
  cur.rd = next.rd;
  cur.games += 1;
  cur.peak = Math.max(cur.peak, cur.rating);
  bag[opts.category] = cur;
  bag.history.unshift({
    at: Date.now(),
    category: opts.category,
    rating: cur.rating,
    delta,
    opp: opts.oppName,
  });
  bag.history = bag.history.slice(0, 120);
  saveRatings(bag);
  return { rating: cur.rating, delta, category: opts.category };
}

export function categoryFromTimeControl(id: string): TcCategory {
  if (id === "unlimited") return "classical";
  if (id === "daily" || /d$/i.test(id)) return "daily";
  const base = parseInt(id, 10);
  if (!Number.isFinite(base)) return "blitz";
  if (base < 3) return "bullet";
  if (base < 10) return "blitz";
  if (base < 25) return "rapid";
  return "classical";
}

export interface LeaderboardRow {
  name: string;
  rating: number;
  games: number;
  you?: boolean;
}

/** Local player only — no invented GM names. Public ladder comes from /api/social/profile. */
export function getLeaderboard(category: TcCategory = "blitz"): LeaderboardRow[] {
  const you = getRatings()[category] || getRatings().blitz;
  const name =
    typeof window !== "undefined" ? getSettings().displayName || "You" : "You";
  return [{ name, rating: you.rating, games: you.games, you: true }];
}
