import type { GameReviewResult } from "@/lib/review/types";
import { lsGet, lsSet } from "@/lib/storage/scope";

const KEY = "aether.retryQueue.v1";

export interface RetryItem {
  id: string;
  fen: string;
  expectedSan: string;
  playedSan: string;
  grade: string;
  lesson: string;
  sourceGame?: string;
  createdAt: number;
  solved?: boolean;
}

function read(): RetryItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(lsGet(KEY) || "[]") as RetryItem[];
  } catch {
    return [];
  }
}

function write(rows: RetryItem[]) {
  lsSet(KEY, JSON.stringify(rows.slice(0, 200)));
}

export function listRetryQueue(): RetryItem[] {
  return read().sort((a, b) => Number(!!a.solved) - Number(!!b.solved) || b.createdAt - a.createdAt);
}

export function addRetry(item: Omit<RetryItem, "id" | "createdAt">) {
  const rows = read();
  if (rows.some((r) => r.fen === item.fen && r.expectedSan === item.expectedSan)) return;
  rows.unshift({
    ...item,
    id: `rt_${Date.now().toString(36)}`,
    createdAt: Date.now(),
  });
  write(rows);
}

export function markRetry(id: string, solved: boolean) {
  const rows = read();
  const row = rows.find((r) => r.id === id);
  if (row) row.solved = solved;
  write(rows);
}

export function harvestReviewForRetry(result: GameReviewResult) {
  const bad = result.moves.filter(
    (m) =>
      (m.grade === "clown" || m.grade === "miss" || m.grade === "mistake" || m.grade === "bad") &&
      m.bestMoveSan &&
      m.bestMoveSan !== m.san,
  );
  for (const m of bad.slice(0, 12)) {
    addRetry({
      fen: m.fenBefore,
      expectedSan: m.bestMoveSan!,
      playedSan: m.san,
      grade: m.grade,
      lesson: `You played ${m.san} (${m.cpl}cp). Find the better move.`,
      sourceGame: result.id,
    });
  }
  return bad.length;
}
