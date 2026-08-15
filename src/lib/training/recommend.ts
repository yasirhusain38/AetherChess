import { buildChessDna } from "@/lib/intelligence/chessDna";
import { loadPuzzleRating } from "@/lib/personal/mistakePuzzles";
import { listRetryQueue } from "@/lib/training/retryQueue";

export interface TrainingTask {
  id: string;
  title: string;
  duration: number;
  difficulty: "easy" | "medium" | "hard";
  reason: string;
  benefit: string;
  href: string;
}

export function recommendToday(): TrainingTask[] {
  if (typeof window === "undefined") return [];
  const dna = buildChessDna(40);
  const puzzle = loadPuzzleRating();
  const retry = listRetryQueue().filter((r) => !r.solved);
  const tasks: TrainingTask[] = [];

  if (retry.length) {
    tasks.push({
      id: "retry",
      title: `Retry ${Math.min(5, retry.length)} of your own mistakes`,
      duration: 10,
      difficulty: "hard",
      reason: `${retry.length} unsolved positions from your reviews.`,
      benefit: "Highest transfer — these are positions you already failed.",
      href: "/train/retry",
    });
  }

  if (dna.weaknesses[0]) {
    const w = dna.weaknesses[0];
    tasks.push({
      id: "weak",
      title: w.label,
      duration: 12,
      difficulty: dna.blunderRate > 10 ? "hard" : "medium",
      reason: w.tip,
      benefit: "Attacks the leak that shows up most in your PGN.",
      href: w.href,
    });
  }

  tasks.push({
    id: "puzzles",
    title: puzzle.games < 10 ? "Daily + 8 rated puzzles" : "8 rated puzzles at your level",
    duration: 8,
    difficulty: puzzle.rating > 1700 ? "hard" : "medium",
    reason: `Puzzle rating ${puzzle.rating}.`,
    benefit: "Keeps tactical vision from rotting between games.",
    href: "/puzzles",
  });

  if (dna.openings[0] && dna.openings.some((o) => o.score < 40 && o.games >= 3)) {
    const bad = [...dna.openings].sort((a, b) => a.score - b.score)[0];
    tasks.push({
      id: "open",
      title: `Opening drill: ${bad.name}`,
      duration: 10,
      difficulty: "medium",
      reason: `${bad.score}% over ${bad.games} games.`,
      benefit: "Stops the same book leak before the next session.",
      href: "/explore",
    });
  }

  tasks.push({
    id: "end",
    title: "10 minutes rook / king-pawn endgame",
    duration: 10,
    difficulty: "medium",
    reason: dna.phase.endgame && dna.phase.endgame < dna.phase.middlegame
      ? "Endgame accuracy trails your middlegame."
      : "Conversion practice compounds every rating point.",
    benefit: "Fewer drawn won games.",
    href: "/learn/endgames",
  });

  tasks.push({
    id: "scout",
    title: "Scout or Twin the next opponent",
    duration: 8,
    difficulty: "easy",
    reason: "Preparation beats extra puzzles the night before a match.",
    benefit: "You walk into their pet line having already lost to the Twin once.",
    href: "/scout",
  });

  return tasks.slice(0, 6);
}
