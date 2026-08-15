import { walkOpening } from "@/lib/chess/openings";
import type { ChessDna } from "@/lib/intelligence/chessDna";
import { explainMove } from "@/lib/review/explainMove";
import type { ReviewMove } from "@/lib/review/types";

export const COACH_PROMPTS = [
  "Why is this move bad?",
  "What should I have played?",
  "What is the opponent threatening?",
  "What is my plan?",
  "What should I calculate?",
  "Why is this position difficult?",
  "Explain this like a beginner.",
  "Explain it like a coach.",
  "Explain it like a grandmaster.",
  "What are the candidate moves?",
  "What is the strategic idea?",
] as const;

export type CoachPrompt = (typeof COACH_PROMPTS)[number];

export function groundedCoachAnswer(
  prompt: CoachPrompt,
  ctx: {
    move: ReviewMove | null;
    historySans: string[];
    dna?: ChessDna | null;
  },
): string {
  const m = ctx.move;
  if (!m) {
    return "Step to a move first. I only talk about the position on the board and the stored engine numbers — I will not invent a line.";
  }
  const lesson = explainMove(m, ctx.historySans);
  const book = walkOpening(ctx.historySans.slice(0, m.ply));
  const opening = book.current ? `${book.current.eco || ""} ${book.current.name}`.trim() : "this position";
  const evalN = (m.evalCp / 100).toFixed(2);
  const dnaNote = ctx.dna?.weaknesses[0]
    ? ` Your DNA flags ${ctx.dna.weaknesses[0].label.toLowerCase()} as a recurring leak.`
    : "";

  switch (prompt) {
    case "Why is this move bad?":
      return m.cpl < 30
        ? `${m.san} is not bad on the numbers (CPL ${m.cpl}, eval ${evalN}). ${lesson.why}`
        : `${m.san} is graded ${m.grade} because it loses ~${m.cpl}cp. ${lesson.whatChanged} ${lesson.alternative}`;
    case "What should I have played?":
      return m.bestMoveSan
        ? `Engine choice: ${m.bestMoveSan}. Line: ${m.pv.slice(0, 8).join(" ") || m.bestMoveSan}. I will not add moves that are not in this PV.`
        : "No alternative was stored for this ply. Re-run Game Review at a higher depth.";
    case "What is the opponent threatening?":
      return lesson.threat;
    case "What is my plan?":
      return `${lesson.strategy} In ${opening}, stay with ${m.color === "w" ? "White" : "Black"}'s worst-placed piece and the eval (${evalN}).${dnaNote}`;
    case "What should I calculate?":
      return `Calculate checks, captures, and threats from both sides, then compare ${m.san} to ${m.bestMoveSan || "the engine move"}. ${lesson.tactic}`;
    case "Why is this position difficult?":
      return Math.abs(m.evalCp) < 40
        ? `Eval is close (${evalN}) — one inaccuracy flips the result. ${lesson.strategy}`
        : `Eval is already ${evalN}. Difficulty is conversion or defense, not finding a quiet developing move.`;
    case "Explain this like a beginner.":
      return `${m.san} ${m.cpl <= 20 ? "was a good, simple move." : "gave something away."} After it, the engine says ${evalN}. If you only remember one thing: ${lesson.lesson}`;
    case "Explain it like a coach.":
      return `${lesson.why} ${lesson.whatChanged} ${lesson.consequence} Homework: ${lesson.lesson}${dnaNote}`;
    case "Explain it like a grandmaster.":
      return `CPL ${m.cpl}, ${m.phase}, eval ${evalN}. ${lesson.alternative} ${lesson.strategy} No narrative beyond the stored PV.`;
    case "What are the candidate moves?":
      return [m.san, m.bestMoveSan, m.pv[0]].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ") ||
        "Only the played move is stored. Turn on analysis for more candidates.";
    case "What is the strategic idea?":
      return `${lesson.strategy} Opening context: ${opening}.`;
    default:
      return lesson.lesson;
  }
}
