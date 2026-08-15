import { walkOpening } from "@/lib/chess/openings";
import { gradeLabel } from "@/lib/review/classify";
import type { ReviewMove, SigmaGrade } from "@/lib/review/types";

export interface MoveLesson {
  whatChanged: string;
  why: string;
  threat: string;
  alternative: string;
  tactic: string;
  strategy: string;
  consequence: string;
  lesson: string;
}

function evalText(cp: number) {
  if (Math.abs(cp) > 9000) return cp > 0 ? "mate for White" : "mate for Black";
  const n = (cp / 100).toFixed(2);
  return cp > 40 ? `White +${n}` : cp < -40 ? `Black ${n}` : `equal (${n})`;
}

/** Grounded explanation from engine numbers only — no invented tactics. */
export function explainMove(m: ReviewMove, historySans: string[]): MoveLesson {
  const book = walkOpening(historySans.slice(0, m.ply));
  const swing = m.evalCp - m.evalBeforeCp;
  const swingPov = m.color === "w" ? swing : -swing;
  const whatChanged =
    Math.abs(swing) < 15
      ? `Evaluation stayed near ${evalText(m.evalCp)}.`
      : `Evaluation moved from ${evalText(m.evalBeforeCp)} to ${evalText(m.evalCp)} (${swingPov >= 0 ? "+" : ""}${(swingPov / 100).toFixed(2)} for the mover).`;

  const why =
    m.grade === "book"
      ? `${m.san} is theory${book.current?.name ? ` (${book.current.eco || ""} ${book.current.name})` : ""}.`
      : m.cpl <= 15
        ? `${m.san} matches the engine (CPL ${m.cpl}).`
        : `${m.san} costs about ${m.cpl} centipawns versus the engine choice.`;

  const threat =
    m.bestMoveSan && m.bestMoveSan !== m.san && m.cpl >= 80
      ? `The position now allows a stronger reply than before this move. Engine wanted ${m.bestMoveSan}.`
      : m.pv[1]
        ? `Main reply in the engine line: ${m.pv[1]}.`
        : "No forced opponent threat is listed in this line.";

  const alternative = m.bestMoveSan && m.bestMoveSan !== m.san
    ? `Best alternative: ${m.bestMoveSan}${m.pv.length ? ` (${m.pv.slice(0, 6).join(" ")})` : ""}.`
    : "This was the engine's preferred move (or no alternative was stored).";

  const tactic =
    m.grade === "sigma" || m.grade === "awesome" || m.grade === "miss"
      ? "Forcing sequence — checks, captures, or a hanging piece decided the grade."
      : m.cpl >= 200
        ? "Likely a missed tactic or hanging unit (large CPL)."
        : "No specific tactic tag — judge from the eval swing, not a guessed motif.";

  const strategy =
    m.phase === "opening"
      ? "Opening: development, center, and king safety matter more than one pawn."
      : m.phase === "endgame"
        ? "Endgame: king activity and passed pawns outweigh flashy tactics."
        : "Middlegame: improve worst piece, stop opponent's idea, then look for your own.";

  const consequence =
    swingPov <= -200
      ? "You handed over a winning (or drawing) chance. This is a training position."
      : swingPov >= 200
        ? "You created a serious problem for the opponent."
        : "The game character did not flip on this move.";

  const lesson =
    m.cpl >= 100
      ? `Before ${m.san}, list checks, captures, and threats. Then compare to ${m.bestMoveSan || "the engine move"}.`
      : `${m.san} is ${gradeLabel(m.grade as SigmaGrade)}. Keep the same process on the next decision.`;

  return { whatChanged, why, threat, alternative, tactic, strategy, consequence, lesson };
}
