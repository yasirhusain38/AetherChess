import { lsGet, lsSet } from "@/lib/storage/scope";

const KEY = "aether.puzzle.sr.v1";

export interface SrCard {
  id: string;
  due: number;
  intervalDays: number;
  ease: number;
  reps: number;
  lapses: number;
}

function read(): Record<string, SrCard> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(lsGet(KEY) || "{}") as Record<string, SrCard>;
  } catch {
    return {};
  }
}

function write(m: Record<string, SrCard>) {
  lsSet(KEY, JSON.stringify(m));
}

export function schedulePuzzle(id: string, quality: 0 | 3 | 5) {
  const all = read();
  const now = Date.now();
  const cur = all[id] || {
    id,
    due: now,
    intervalDays: 0,
    ease: 2.5,
    reps: 0,
    lapses: 0,
  };
  if (quality === 0) {
    cur.lapses += 1;
    cur.reps = 0;
    cur.intervalDays = 0;
    cur.due = now + 10 * 60_000;
    cur.ease = Math.max(1.3, cur.ease - 0.2);
  } else {
    cur.reps += 1;
    if (cur.reps === 1) cur.intervalDays = 1;
    else if (cur.reps === 2) cur.intervalDays = 3;
    else cur.intervalDays = Math.round(cur.intervalDays * cur.ease);
    if (quality === 5) cur.ease = Math.min(2.8, cur.ease + 0.05);
    cur.due = now + cur.intervalDays * 86_400_000;
  }
  all[id] = cur;
  write(all);
  return cur;
}

export function duePuzzleIds(now = Date.now()): string[] {
  return Object.values(read())
    .filter((c) => c.due <= now)
    .sort((a, b) => a.due - b.due)
    .map((c) => c.id);
}
