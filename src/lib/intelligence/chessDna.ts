/**
 * Player intelligence model derived from local games + ratings.
 * This is Aether's moat: every game updates the answers Supercoach asks.
 */
import { Chess } from "chess.js";
import { classifyGame } from "@/lib/chess/analysis";
import { openingFromSans } from "@/lib/chess/openingName";
import { getRatings, type TcCategory } from "@/lib/chess/rating";
import { getStorageEpoch, listGames, type SavedGame } from "@/lib/storage";
import { loadPuzzleRating } from "@/lib/personal/mistakePuzzles";
import { loadEngagement } from "@/lib/engagement";

export interface ColorSplit {
  games: number;
  score: number;
  accuracy: number;
}

export interface DnaOpening {
  name: string;
  eco?: string;
  games: number;
  score: number;
  accuracy: number;
}

export interface DnaWeakness {
  id: string;
  label: string;
  count: number;
  tip: string;
  href: string;
}

export interface TrainItem {
  title: string;
  why: string;
  href: string;
  minutes: number;
}

export interface ChessDna {
  games: number;
  estimatedElo: number;
  accuracy: number;
  blunderRate: number;
  style: {
    label: string;
    aggression: number;
    solidity: number;
    risk: number;
  };
  byColor: { w: ColorSplit; b: ColorSplit };
  byTc: Partial<Record<TcCategory | string, { games: number; scorePct: number }>>;
  phase: { opening: number; middlegame: number; endgame: number };
  openings: DnaOpening[];
  weaknesses: DnaWeakness[];
  stopDoing: string[];
  trainToday: TrainItem[];
  timePressure: { note: string; shortGames: number };
  dangerous: string[];
  answers: { q: string; a: string }[];
  lastUpdated: number;
}

function youSide(g: SavedGame): "w" | "b" | null {
  if (/you/i.test(g.white) || g.mode === "bot" || g.mode === "twin") return "w";
  if (/you/i.test(g.black)) return "b";
  if (g.mode === "pass") return null;
  return "w";
}

function resultScore(g: SavedGame, side: "w" | "b"): 0 | 0.5 | 1 {
  if (g.result === "1/2-1/2") return 0.5;
  if (g.result === "1-0") return side === "w" ? 1 : 0;
  if (g.result === "0-1") return side === "b" ? 1 : 0;
  return 0.5;
}

function emptyColor(): ColorSplit {
  return { games: 0, score: 0, accuracy: 0 };
}

let dnaCache: { epoch: number; max: number; dna: ChessDna } | null = null;

export function buildChessDna(maxGames = 40): ChessDna {
  const epoch = getStorageEpoch();
  if (dnaCache && dnaCache.epoch === epoch && dnaCache.max === maxGames) {
    return dnaCache.dna;
  }
  const games = listGames().slice(0, maxGames);
  const ratings = getRatings();
  const puzzle = loadPuzzleRating();
  const eng = loadEngagement();

  const byColor = { w: emptyColor(), b: emptyColor() };
  const accBuckets = { w: [] as number[], b: [] as number[] };
  const phaseBuckets = { opening: [] as number[], middlegame: [] as number[], endgame: [] as number[] };
  const openingMap = new Map<string, { name: string; eco?: string; games: number; score: number; acc: number }>();
  const weak = new Map<string, number>();
  const oppLoss = new Map<string, number>();
  let blunders = 0;
  let movesYou = 0;
  let captures = 0;
  let checks = 0;
  let shortGames = 0;
  let shortBlunders = 0;
  let youAccSum = 0;
  let youAccN = 0;
  const tcMap = new Map<string, { games: number; score: number }>();

  for (const g of games) {
    const side = youSide(g);
    if (!side) continue;
    const score = resultScore(g, side);
    const tc = (g.timeControl || "5+0").split("+")[0];
    const cat =
      tc === "unlimited" || Number(tc) >= 25
        ? "classical"
        : Number(tc) >= 10
          ? "rapid"
          : Number(tc) >= 3
            ? "blitz"
            : "bullet";
    const tcur = tcMap.get(cat) || { games: 0, score: 0 };
    tcur.games += 1;
    tcur.score += score;
    tcMap.set(cat, tcur);

    const opp = side === "w" ? g.black : g.white;
    if (score === 0 && opp) oppLoss.set(opp, (oppLoss.get(opp) || 0) + 1);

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
      const youAcc = side === "w" ? summary.accuracyWhite : summary.accuracyBlack;
      youAccSum += youAcc;
      youAccN += 1;
      accBuckets[side].push(youAcc);
      byColor[side].games += 1;
      byColor[side].score += score;

      const ok = openingMap.get(op.name) || {
        name: op.name,
        eco: op.eco,
        games: 0,
        score: 0,
        acc: 0,
      };
      ok.games += 1;
      ok.score += score;
      ok.acc += youAcc;
      openingMap.set(op.name, ok);

      const short = sans.length < 28;
      if (short) shortGames += 1;

      summary.moves.forEach((m, i) => {
        if (m.color !== side) return;
        movesYou += 1;
        if (m.san.includes("x")) captures += 1;
        if (m.san.includes("+") || m.san.includes("#")) checks += 1;
        const phase = i < 16 ? "opening" : i > summary.moves.length * 0.7 || i > 50 ? "endgame" : "middlegame";
        const sc =
          m.classification === "brilliant" ||
          m.classification === "great" ||
          m.classification === "best"
            ? 100
            : m.classification === "excellent" ||
                m.classification === "good" ||
                m.classification === "book"
              ? 88
              : m.classification === "inaccuracy"
                ? 68
                : m.classification === "mistake"
                  ? 42
                  : 18;
        phaseBuckets[phase].push(sc);
        const bad =
          m.classification === "blunder" ||
          m.classification === "miss" ||
          m.classification === "mistake";
        if (bad) {
          blunders += 1;
          if (short) shortBlunders += 1;
          const key =
            m.classification === "miss"
              ? "missed-tactics"
              : phase === "opening"
                ? "opening-leaks"
                : phase === "endgame"
                  ? "endgame-conversion"
                  : "middlegame-calculation";
          weak.set(key, (weak.get(key) || 0) + 1);
        }
      });
    } catch {
      /* skip */
    }
  }

  const avg = (a: number[]) =>
    a.length ? Math.round((a.reduce((x, y) => x + y, 0) / a.length) * 10) / 10 : 0;

  for (const c of ["w", "b"] as const) {
    byColor[c].accuracy = avg(accBuckets[c]);
    byColor[c].score = byColor[c].games
      ? Math.round((byColor[c].score / byColor[c].games) * 1000) / 10
      : 0;
  }

  const accuracy = youAccN ? Math.round((youAccSum / youAccN) * 10) / 10 : 0;
  const blunderRate = movesYou ? Math.round((blunders / movesYou) * 1000) / 10 : 0;
  const aggression = movesYou ? Math.round((captures / movesYou) * 100) : 35;
  const checkRate = movesYou ? Math.round((checks / movesYou) * 100) : 10;
  const risk = Math.min(100, Math.round(blunderRate * 4 + aggression * 0.4));
  const solidity = Math.max(0, 100 - risk);
  const styleLabel =
    aggression >= 42 && checkRate >= 12
      ? "Aggressive tactician"
      : solidity >= 65
        ? "Positional grinder"
        : accuracy >= 80
          ? "Clean technician"
          : "Developing all-rounder";

  const blitz = ratings.blitz.rating;
  const estimatedElo = Math.round(
    blitz * 0.55 +
      (accuracy || 70) * 8 +
      (puzzle.rating || 1200) * 0.2 +
      Math.min(80, games.length),
  );

  const META: Record<string, Omit<DnaWeakness, "count">> = {
    "missed-tactics": {
      id: "missed-tactics",
      label: "Missed tactics",
      tip: "You leave forcing moves on the table. Train forks and pins from your own games.",
      href: "/train?mode=mine",
    },
    "opening-leaks": {
      id: "opening-leaks",
      label: "Opening leaks",
      tip: "You leave book too early or misplay the first 10 moves.",
      href: "/openings",
    },
    "endgame-conversion": {
      id: "endgame-conversion",
      label: "Endgame conversion",
      tip: "Winning positions slip. Lucena / king activity first.",
      href: "/learn/endgames",
    },
    "middlegame-calculation": {
      id: "middlegame-calculation",
      label: "Middlegame calculation",
      tip: "Pause on checks, captures, threats before the obvious developing move.",
      href: "/puzzles",
    },
  };

  const weaknesses: DnaWeakness[] = [...weak.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, count]) => ({
      ...(META[id] || {
        id,
        label: id,
        tip: "Review critical moments after each game.",
        href: "/review",
      }),
      count,
    }));

  const openings: DnaOpening[] = [...openingMap.values()]
    .map((o) => ({
      name: o.name,
      eco: o.eco,
      games: o.games,
      score: Math.round((o.score / Math.max(1, o.games)) * 1000) / 10,
      accuracy: Math.round(o.acc / Math.max(1, o.games)),
    }))
    .sort((a, b) => b.games - a.games)
    .slice(0, 8);

  const worstOpening = [...openings].sort((a, b) => a.score - b.score)[0];
  const bestOpening = [...openings].sort((a, b) => b.score - a.score)[0];
  const weakPhase =
    phaseBuckets.endgame.length && avg(phaseBuckets.endgame) < avg(phaseBuckets.opening)
      ? "endgame"
      : avg(phaseBuckets.opening) < avg(phaseBuckets.middlegame)
        ? "opening"
        : "middlegame";

  const stopDoing: string[] = [];
  if (worstOpening && worstOpening.games >= 3 && worstOpening.score < 40) {
    stopDoing.push(`Stop auto-piloting ${worstOpening.name} (${worstOpening.score}% score).`);
  }
  if (blunderRate > 8) stopDoing.push("Stop moving in under 3 seconds when the position is still sharp.");
  if (byColor.b.games >= 3 && byColor.b.score + 8 < byColor.w.score) {
    stopDoing.push("Stop treating Black as the same as White — your Black score is leaking.");
  }
  if (!stopDoing.length) {
    stopDoing.push("No chronic leak yet — keep the play → review → one puzzle loop.");
  }

  const trainToday: TrainItem[] = [];
  if (weaknesses[0]) {
    trainToday.push({
      title: weaknesses[0].label,
      why: weaknesses[0].tip,
      href: weaknesses[0].href,
      minutes: 12,
    });
  }
  trainToday.push({
    title: "Puzzles from your games",
    why: "Your last blunders become the only tactics that matter.",
    href: "/train?mode=mine",
    minutes: 10,
  });
  if (worstOpening) {
    trainToday.push({
      title: `Drill ${worstOpening.name}`,
      why: `Score ${worstOpening.score}% in ${worstOpening.games} games.`,
      href: "/openings",
      minutes: 8,
    });
  }
  trainToday.push({
    title: "Scout tomorrow’s opponent",
    why: "Twin rehearsal beats opening trivia.",
    href: "/scout",
    minutes: 8,
  });

  const dangerous = [...oppLoss.entries()]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, n]) => `${name} (${n} losses)`);

  const byTc: ChessDna["byTc"] = {};
  for (const [k, v] of tcMap) {
    byTc[k] = { games: v.games, scorePct: Math.round((v.score / v.games) * 1000) / 10 };
  }

  const answers = [
    {
      q: "How strong am I?",
      a: games.length
        ? `About ${estimatedElo} playing strength (blend of ${ratings.blitz.rating} blitz Glicko, ${accuracy || "—"}% review accuracy, puzzle ${puzzle.rating}).`
        : "Play or import games — strength is estimated from your real results, not a guess.",
    },
    {
      q: "What are my real weaknesses?",
      a: weaknesses.length
        ? weaknesses.map((w) => `${w.label} (${w.count})`).join(", ")
        : "Not enough reviewed games yet.",
    },
    {
      q: "What openings actually work for me?",
      a: bestOpening
        ? `${bestOpening.name} scores ${bestOpening.score}% over ${bestOpening.games} games.`
        : "Need a few more games in the same opening.",
    },
    {
      q: "What should I stop doing?",
      a: stopDoing[0],
    },
    {
      q: "What should I train today?",
      a: trainToday[0]
        ? `${trainToday[0].title} — ${trainToday[0].why}`
        : "Import 5 games, then open Supercoach.",
    },
    {
      q: "How do I perform under time pressure?",
      a: shortGames
        ? `${shortGames} short games; blunder share in those is ${
            shortGames ? Math.round((shortBlunders / Math.max(1, movesYou)) * 1000) / 10 : 0
          }%.`
        : "Not enough short games to judge the clock yet.",
    },
    {
      q: "Which opponents are dangerous?",
      a: dangerous.length ? dangerous.join(" · ") : "No repeat nemesis yet — Scout the next name anyway.",
    },
    {
      q: "What is my style?",
      a: `${styleLabel}. Aggression ${aggression}, solidity ${solidity}, risk ${risk}. Streak ${eng.streak}.`,
    },
    {
      q: "Which phase leaks?",
      a: `Your weakest phase estimate is the ${weakPhase}. Opening ${avg(phaseBuckets.opening)} · middle ${avg(phaseBuckets.middlegame)} · end ${avg(phaseBuckets.endgame)}.`,
    },
  ];

  const dna: ChessDna = {
    games: games.length,
    estimatedElo,
    accuracy,
    blunderRate,
    style: { label: styleLabel, aggression, solidity, risk },
    byColor,
    byTc,
    phase: {
      opening: avg(phaseBuckets.opening),
      middlegame: avg(phaseBuckets.middlegame),
      endgame: avg(phaseBuckets.endgame),
    },
    openings,
    weaknesses,
    stopDoing,
    trainToday,
    timePressure: {
      shortGames,
      note:
        shortGames > 3 && shortBlunders > blunders * 0.4
          ? "Your short games leak more than long ones — increment or 10+0 until the tactic holds."
          : "Clock is not the main leak yet.",
    },
    dangerous,
    answers,
    lastUpdated: Date.now(),
  };
  dnaCache = { epoch, max: maxGames, dna };
  return dna;
}
