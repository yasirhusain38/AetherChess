/**
 * Map of where ML / deep-learning-style models are used on Aether.
 * Keep this as the product checklist for future real NNUE / cloud models.
 */

export const ML_USAGE = [
  {
    id: "bot-nn",
    title: "Play bots (neural eval + policy)",
    path: "/play",
    how: "Shallow neural net evaluates positions; policy prior orders moves for deeper search. Blunder rates still model human rating.",
  },
  {
    id: "twin-style",
    title: "Twin Bot style DNA",
    path: "/scout → Twin",
    how: "Style embedding from repertoire/capture/check rates clones opponent aggression vs solidity.",
  },
  {
    id: "review-grades",
    title: "Game Review move grades",
    path: "/review",
    how: "Engine + centipawn loss classification (Sigma→Clown); NN eval can re-rank critical moments.",
  },
  {
    id: "coach-plan",
    title: "Supercoach plan",
    path: "/supercoach",
    how: "Weakness clustering from stats/streaks — rule + feature hybrid (upgrade path: train on user games).",
  },
  {
    id: "puzzles",
    title: "Puzzle rating & themes",
    path: "/train",
    how: "Elo-ish progression + theme tags; future: difficulty model from solve time / fail rate.",
  },
  {
    id: "scout-oracle",
    title: "Scout Oracle scores",
    path: "/scout",
    how: "Multi-factor scoring on openings/tilt/clock — ensemble of heuristics ready for supervised weights.",
  },
  {
    id: "matchmaking",
    title: "Live matchmaking",
    path: "/play/live",
    how: "Rating proximity queue; future: Glicko + win-prob model for fairer pairs.",
  },
] as const;
