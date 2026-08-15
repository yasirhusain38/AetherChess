/**
 * Privacy-conscious product analytics.
 * Events stay on-device unless the user later opts into a first-party collector.
 * No third-party pixels. No raw PGN uploaded from here.
 */
import { lsGet, lsSet } from "@/lib/storage/scope";

const KEY = "aether.analytics.v1";

export type AnalyticEvent =
  | "game_started"
  | "game_completed"
  | "game_abandoned"
  | "analysis_session"
  | "puzzle_attempt"
  | "puzzle_solved"
  | "training_complete"
  | "scout_run"
  | "feature_open";

export interface AnalyticRow {
  name: AnalyticEvent;
  at: number;
  meta?: string;
}

function read(): AnalyticRow[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(lsGet(KEY) || "[]") as AnalyticRow[];
  } catch {
    return [];
  }
}

export function track(name: AnalyticEvent, meta?: string) {
  if (typeof window === "undefined") return;
  const rows = read();
  rows.push({ name, at: Date.now(), meta: meta?.slice(0, 40) });
  lsSet(KEY, JSON.stringify(rows.slice(-400)));
}

export function summarizeAnalytics() {
  const rows = read();
  const since = Date.now() - 7 * 86_400_000;
  const week = rows.filter((r) => r.at >= since);
  const count = (n: AnalyticEvent) => week.filter((r) => r.name === n).length;
  return {
    weekEvents: week.length,
    gamesCompleted: count("game_completed"),
    analysis: count("analysis_session"),
    puzzles: count("puzzle_solved"),
    scouts: count("scout_run"),
  };
}
