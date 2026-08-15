import type { ReviewMove } from "@/lib/review/types";

export type ClockSource = "pgn" | "estimated" | "none";

export interface TimeReport {
  source: ClockSource;
  score: number;
  avgMs: { w: number; b: number };
  fastMoves: number;
  slowMoves: number;
  pressureMoves: number;
  pressureBlunders: number;
  phaseAvgMs: { opening: number; middlegame: number; endgame: number };
  recs: string[];
}

/** Parse `[%clk H:MM:SS]` remaining clocks in move order. */
export function parseClkRemaining(pgn: string): number[] {
  const out: number[] = [];
  const re = /\[%clk\s+(\d+):(\d+):(\d+(?:\.\d+)?)\]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(pgn))) {
    const h = Number(m[1]);
    const min = Number(m[2]);
    const s = Number(m[3]);
    out.push(((h * 60 + min) * 60 + s) * 1000);
  }
  return out;
}

export function spentFromRemaining(remain: number[]): number[] {
  const spent: number[] = [];
  let lastW: number | null = null;
  let lastB: number | null = null;
  remain.forEach((ms, i) => {
    const white = i % 2 === 0;
    if (white) {
      spent.push(lastW == null ? 0 : Math.max(0, lastW - ms));
      lastW = ms;
    } else {
      spent.push(lastB == null ? 0 : Math.max(0, lastB - ms));
      lastB = ms;
    }
  });
  return spent;
}

function avg(xs: number[]) {
  return xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0;
}

export function analyzeTimeUsage(
  moves: ReviewMove[],
  pgn?: string,
): TimeReport {
  const clk = pgn ? parseClkRemaining(pgn) : [];
  const source: ClockSource =
    clk.length >= 2 && clk.length >= Math.min(6, Math.max(2, moves.length))
      ? "pgn"
      : moves.some((m) => (m.timeSpentMs || 0) > 0)
        ? "estimated"
        : "none";
  const spent =
    source === "pgn" ? spentFromRemaining(clk) : moves.map((m) => m.timeSpentMs || 0);

  const byColor = { w: [] as number[], b: [] as number[] };
  const byPhase = { opening: [] as number[], middlegame: [] as number[], endgame: [] as number[] };
  let fast = 0;
  let slow = 0;
  let pressure = 0;
  let pressureBlunders = 0;

  moves.forEach((m, i) => {
    const ms = spent[i] || 0;
    byColor[m.color].push(ms);
    byPhase[m.phase].push(ms);
    if (ms > 0 && ms < 1500) fast += 1;
    if (ms > 20000) slow += 1;
    const remain = clk[i];
    const under = remain != null ? remain < 15000 : ms > 0 && i > moves.length * 0.75 && ms < 2000;
    if (under) {
      pressure += 1;
      if (m.grade === "clown" || m.grade === "miss" || m.grade === "mistake") pressureBlunders += 1;
    }
  });

  const all = [...byColor.w, ...byColor.b].filter((n) => n > 0);
  const mean = avg(all);
  let score = 70;
  if (source === "none") score = 0;
  else {
    if (pressureBlunders > 0) score -= pressureBlunders * 8;
    if (fast > moves.length * 0.35) score -= 10;
    if (slow > 6) score -= 5;
    if (byPhase.opening.length && avg(byPhase.opening) > avg(byPhase.middlegame) * 1.4) score -= 8;
    score = Math.max(5, Math.min(99, score));
  }

  const recs: string[] = [];
  if (source === "estimated") {
    recs.push("This PGN had no [%clk] stamps — times are estimated. Import games with clocks for a real score.");
  }
  if (source === "none") recs.push("No clock data. Play a timed game or import a clocked PGN.");
  if (pressureBlunders) recs.push(`${pressureBlunders} mistakes came with a short clock. Add increment or pre-move only in dead positions.`);
  if (fast > moves.length * 0.35) recs.push("You flag a lot of moves under 1.5s. Pause on every check/capture/threat.");
  if (byPhase.opening.length && avg(byPhase.opening) > 8000) recs.push("Too much clock in the opening. Play your book faster; save time for the first new position.");
  if (byPhase.endgame.length && avg(byPhase.endgame) < 2000 && byPhase.endgame.length > 4) {
    recs.push("Endgames are being blitzed. Convert with the same care as the middlegame.");
  }
  if (!recs.length && source === "pgn") recs.push("Clock usage looks balanced. Keep increment habits.");

  return {
    source,
    score,
    avgMs: { w: avg(byColor.w), b: avg(byColor.b) },
    fastMoves: fast,
    slowMoves: slow,
    pressureMoves: pressure,
    pressureBlunders,
    phaseAvgMs: {
      opening: avg(byPhase.opening),
      middlegame: avg(byPhase.middlegame),
      endgame: avg(byPhase.endgame),
    },
    recs,
  };
}
