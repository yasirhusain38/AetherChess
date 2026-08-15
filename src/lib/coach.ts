import { buildChessDna } from "@/lib/intelligence/chessDna";
import { loadEngagement } from "@/lib/engagement";

export interface Quest {
  id: string;
  title: string;
  detail: string;
  minutes: number;
  xp: number;
  href: string;
  tag: string;
}

export interface CoachPlan {
  greeting: string;
  focus: string;
  streak: number;
  weeklyGoalMinutes: number;
  weeklyDoneMinutes: number;
  quests: Quest[];
  weaknesses: string[];
}

export function getCoachPlan(): CoachPlan {
  const eng = loadEngagement();
  const dna = typeof window === "undefined" ? null : buildChessDna(40);
  const focus =
    dna?.weaknesses[0]?.label ||
    (dna && dna.games === 0 ? "Import or play 3 games so the plan is yours" : "Time-pressure tactics");
  const weaknesses =
    dna?.weaknesses.length
      ? dna.weaknesses.map((w) => w.label)
      : ["Not enough games yet — play a bot or import PGN"];

  const quests: Quest[] = (dna?.trainToday || []).slice(0, 4).map((t, i) => ({
    id: `dna-${i}`,
    title: t.title,
    detail: t.why,
    minutes: t.minutes,
    xp: 30 + i * 5,
    href: t.href,
    tag: i === 0 ? "Priority" : "Today",
  }));

  if (!quests.length) {
    quests.push(
      {
        id: "q-import",
        title: "Import 5 recent games",
        detail: "Chess.com, Lichess, or PGN — DNA stays empty until we see your moves.",
        minutes: 5,
        xp: 25,
        href: "/review",
        tag: "Setup",
      },
      {
        id: "q-puzzles",
        title: "Daily puzzle",
        detail: "One high-quality tactic to start the streak.",
        minutes: 4,
        xp: 20,
        href: "/puzzles",
        tag: "Tactics",
      },
    );
  }

  return {
    greeting: dna?.games
      ? `Your living plan — ${dna.games} games in the model.`
      : "Your living plan is empty until you play or import.",
    focus,
    streak: eng.streak,
    weeklyGoalMinutes: 150,
    weeklyDoneMinutes: Math.min(150, (eng.xp % 200) + (dna?.games ?? 0) * 3),
    quests,
    weaknesses,
  };
}
