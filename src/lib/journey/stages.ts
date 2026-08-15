/**
 * The Aether loop as eight honest stages.
 * Status is derived from evidence — never invented progress.
 */

export type JourneyStageId =
  | "learn"
  | "play"
  | "analyze"
  | "improve"
  | "compete"
  | "socialize"
  | "prepare"
  | "master";

export type JourneyStatus = "start" | "active" | "ready" | "needs_data";

export interface JourneyEvidence {
  games: number;
  accuracy: number;
  weaknesses: number;
  retryOpen: number;
  twinSessions: number;
  scouts: number;
  coursesDone: number;
  openingsTracked: number;
  signedIn: boolean;
  xp: number;
}

export interface JourneyStage {
  id: JourneyStageId;
  n: number;
  title: string;
  promise: string;
  href: string;
  status: JourneyStatus;
  evidence: string;
  next: string;
}

export function journeyStages(e: JourneyEvidence): JourneyStage[] {
  const hasGames = e.games > 0;
  const hasModel = e.games >= 3;
  const deep = e.games >= 20 && e.openingsTracked >= 2;

  return [
    {
      id: "learn",
      n: 1,
      title: "Learn",
      promise: "Rules, mates, endgames, and openings — free, no course wall.",
      href: e.coursesDone > 0 ? "/learn/endgames" : "/learn",
      status: e.coursesDone > 0 ? "active" : "start",
      evidence:
        e.coursesDone > 0
          ? `${e.coursesDone} pathway lesson${e.coursesDone === 1 ? "" : "s"} marked done on this device.`
          : "No pathway progress stored yet.",
      next: e.coursesDone > 0 ? "Drill an endgame that shows up in your games." : "Open the learn hub and pick one mate.",
    },
    {
      id: "play",
      n: 2,
      title: "Play",
      promise: "Bots, Twin, live, daily — the games that feed the model.",
      href: "/play",
      status: hasGames ? "active" : "start",
      evidence: hasGames ? `${e.games} game${e.games === 1 ? "" : "s"} in your vault.` : "No games saved on this identity.",
      next: hasGames ? "Play again, then review — do not skip the report." : "Play one game or import a PGN.",
    },
    {
      id: "analyze",
      n: 3,
      title: "Analyze",
      promise: "Unlimited review: accuracy, grades, clocks if the PGN has them.",
      href: "/review",
      status: hasGames ? "ready" : "needs_data",
      evidence: hasGames
        ? e.accuracy > 0
          ? `Model accuracy ${e.accuracy}% across ${e.games} games.`
          : `${e.games} games waiting for a full review pass.`
        : "Review needs a game. We will not invent accuracy.",
      next: hasGames ? "Open Game Review on your latest PGN." : "Import Chess.com, Lichess, or paste PGN.",
    },
    {
      id: "improve",
      n: 4,
      title: "Improve",
      promise: "Puzzles and retry from your own mistakes — not a generic set.",
      href: e.retryOpen > 0 ? "/train/retry" : "/train?mode=mine",
      status: hasGames ? (e.retryOpen > 0 || e.weaknesses > 0 ? "ready" : "active") : "needs_data",
      evidence: hasGames
        ? e.retryOpen > 0
          ? `${e.retryOpen} unsolved positions from your reviews.`
          : e.weaknesses > 0
            ? `${e.weaknesses} leak${e.weaknesses === 1 ? "" : "s"} tagged from your PGN.`
            : "Games are in — review one to harvest tactics."
        : "Personal puzzles stay empty until a game is classified.",
      next: e.retryOpen > 0 ? "Retry the positions you already missed." : "Train from your games, not a random theme pack.",
    },
    {
      id: "compete",
      n: 5,
      title: "Compete",
      promise: "Rated live, daily, Twin ladder — Glicko-2, no fake GMs.",
      href: "/play/live",
      status: e.twinSessions > 0 || e.games >= 5 ? "active" : "start",
      evidence:
        e.twinSessions > 0
          ? `${e.twinSessions} Twin session${e.twinSessions === 1 ? "" : "s"} on this vault.`
          : hasGames
            ? "Local games exist. Live identity is separate until you sit at a board."
            : "No competitive sessions yet.",
      next: "Seek a live game or fight a Twin of someone you actually play.",
    },
    {
      id: "socialize",
      n: 6,
      title: "Socialize",
      promise: "Friends, clubs, public games — only what you publish.",
      href: e.signedIn ? "/community" : "/signup",
      status: e.signedIn ? "active" : "start",
      evidence: e.signedIn
        ? "Signed in — public archive and friend codes attach to this account."
        : "Guest vault. Community features need an account so they are yours.",
      next: e.signedIn ? "Share a game or add a friend code." : "Create a free account to own this vault.",
    },
    {
      id: "prepare",
      n: 7,
      title: "Prepare",
      promise: "Scout + Twin: walk into their pet line having already lost to it once.",
      href: "/scout",
      status: e.scouts > 0 ? "active" : "start",
      evidence:
        e.scouts > 0
          ? `${e.scouts} scout report${e.scouts === 1 ? "" : "s"} on this device.`
          : "No dossiers yet — Scout stays quiet until you ask.",
      next: "Scout the next opponent. Then play the Twin, not just read the card.",
    },
    {
      id: "master",
      n: 8,
      title: "Master",
      promise: "Chess DNA that answers Supercoach from your games — not a persona we invented.",
      href: hasModel ? "/intelligence" : "/review",
      status: deep ? "ready" : hasModel ? "active" : "needs_data",
      evidence: deep
        ? `${e.games} games · ${e.openingsTracked} openings · DNA is thick enough to trust.`
        : hasModel
          ? `${e.games} games in the model — keep the loop; mastery needs volume.`
          : "DNA is empty. We do not invent a playing style.",
      next: deep ? "Read Chess DNA, then do today's Supercoach item." : "Three honest games beat a fake personality.",
    },
  ];
}

export function focusStage(stages: JourneyStage[]): JourneyStage {
  return (
    stages.find((s) => s.status === "ready") ||
    stages.find((s) => s.status === "needs_data") ||
    stages.find((s) => s.status === "start") ||
    stages[0]
  );
}
