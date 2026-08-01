export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  readMinutes: number;
  /** SEO keywords */
  keywords: string[];
  body: string; // markdown-ish simple paragraphs with ## headers
}

export const POSTS: BlogPost[] = [
  {
    slug: "chessigma-style-free-game-review",
    title: "Chessigma-Style Free Game Review on Aether (Unlimited)",
    description:
      "Import Chess.com, Lichess, or PGN for accuracy, Sigma→Clown grades, and eval graphs — no daily limit.",
    date: "2026-07-15",
    tags: ["Analysis", "Guides"],
    readMinutes: 5,
    keywords: ["chessigma alternative", "free chess game review", "unlimited chess analysis"],
    body: `
## Why free unlimited review matters

Chess.com free users hit daily analysis walls. Chessigma proved the demand for **unlimited browser reviews**. Aether ships the same spine: import → report → train.

## How to run a review

1. Open the home **Game Review** hub.
2. Pick Chess.com, Lichess, or PGN.
3. Fetch games and open a report: accuracy, grades, graph.
4. Drill holes in Opening Trainer or Supercoach modules.

## Grades explained

From **Sigma** (brilliant finds) to **Clown** (blunders) — centipawn-based labels so reports feel familiar if you used Chessigma.
`,
  },
  {
    slug: "how-to-scout-chess-opponents-online",
    title: "How to Scout Chess Opponents Online (Before You Lose to Their Pet Line)",
    description:
      "A practical guide to opponent preparation for online and club tournaments — openings, tilt, and Twin Bot practice.",
    date: "2026-04-12",
    tags: ["Scout", "Improvement"],
    readMinutes: 7,
    keywords: ["chess opponent preparation", "online chess scouting", "chess stalker"],
    body: `
## Why scouting wins rating points

Most club players study openings in a vacuum. Stronger players study **their next opponent**. Online chess makes that easier: public games on Chess.com and Lichess are a free database of habits.

## The 15-minute prep loop

1. Search their username on Aether Scout.
2. Note their **worst color** and soft ECO lines.
3. Check **collapse rate** — do they botch winning positions?
4. Train a **Twin Bot** for 2 games in their pet opening.
5. Write two moves max: “sideline on move 6” and “simplify if better.”

## What beginners should look for

- Do they always play the same first move?
- Do short games (under 20 moves) go badly for them?
- After a loss, does their next game look reckless?

## What titled players add

- Time-pressure patterns and rematch tilt.
- Rating-band performance (do they underperform vs lower-rated grinders?).
- Endgame conversion tables.

## Free vs paid tools

You should never pay just to *see* your own mistakes. Aether keeps scouting and analysis free so preparation stays a habit, not a subscription guilt trip.
`,
  },
  {
    slug: "chess-com-vs-lichess-vs-aether",
    title: "Chess.com vs Lichess vs Aether: Which Platform Should You Main in 2026?",
    description:
      "Honest comparison of freemium limits, free tools, scouting, and coaching — so you pick the right main board.",
    date: "2026-05-02",
    tags: ["Guides", "Platforms"],
    readMinutes: 8,
    keywords: ["chess.com vs lichess", "best free chess site", "aether chess"],
    body: `
## The real question isn’t “which is best?”

It’s **which job** you need: casual play, pure study tools, or preparation + improvement.

## Chess.com

**Wins:** liquidity, events, polished apps, content.
**Cost:** many learning tools gated; ads on free tier.

## Lichess

**Wins:** truly free analysis, puzzles, studies; open ethos.
**Gaps:** less modern polish; no native opponent Twin system.

## Aether

**Wins:** free unlimited learning tools + Scout Oracle + Twin Bot + modern UX.
**Today’s limits:** multiplayer is growing; use bots/live rooms + your main site for huge pools if needed.

## Recommended setup

Many serious players will **multi-home**: play rated pools where friends are, prepare and review on Aether.
`,
  },
  {
    slug: "stop-breaking-chess-streaks",
    title: "Stop Breaking Chess Streaks: The Psychology of Showing Up",
    description:
      "Loss aversion, streaks, and tiny daily quests that keep your chess identity alive — even on busy days.",
    date: "2026-05-18",
    tags: ["Psychology", "Habits"],
    readMinutes: 5,
    keywords: ["chess streak", "chess habit", "chess motivation"],
    body: `
## Why streaks work

Humans hate losing what they already “own.” A 7-day streak is identity: “I’m someone who trains.” Breaking it hurts more than missing a random session.

## The 2-minute floor

On busy days, lower the bar:

- 1 game vs Spark, or
- 3 puzzles, or
- 1 Scout report for tomorrow’s opponent

Aether’s daily quests are designed as **open loops** — unfinished goals stay sticky in memory.

## Email that helps (not spam)

If you opt into streak recovery emails, Aether only nudges when:

- You’re about to lose a streak, or
- You’ve been gone long enough that a gentle win-back makes sense.

## Protect the chain

Open Play. Make one honest game. Close the app. Champions are built on boring consistency.
`,
  },
  {
    slug: "twin-bot-training-explained",
    title: "Twin Bot Training Explained: Practice Against Their Openings",
    description:
      "How style-clone bots help you rehearse real opponents instead of infinite Stockfish punishment.",
    date: "2026-06-01",
    tags: ["Twin Bot", "Training"],
    readMinutes: 6,
    keywords: ["chess twin bot", "practice against opponent style", "chess preparation"],
    body: `
## Engines don’t play like humans

Stockfish at depth 30 never hangs a knight on move 12. Your 1600 club rival does — especially in their favorite Sicilian.

## What Twin Bot copies

From Scout data, Twin prioritizes:

- Opening repertoire moves
- Aggression level
- Typical mistakes (for lower-rated samples)

## How to use it

1. Scout the username.
2. Hit **Train Twin Bot**.
3. Play their color for two games.
4. Note the first moment you felt uncomfortable — that’s your homework line.

## Limits

Twins are models, not mind readers. Still, rehearsing their book is a massive edge over winging it.
`,
  },
  {
    slug: "free-chess-game-review-checklist",
    title: "A Free Chess Game Review Checklist (Under 10 Minutes)",
    description:
      "Accuracy, critical moments, and one takeaway — how to review games without drowning in engine lines.",
    date: "2026-06-20",
    tags: ["Analyze", "Improvement"],
    readMinutes: 6,
    keywords: ["chess game review", "free chess analysis", "how to analyze chess games"],
    body: `
## Don’t analyze every move

Masters review **decisions**, not noise. Use this checklist on Aether Analyze:

1. Result + accuracy gap (White vs Black).
2. First blunder on the timeline — what was the threat?
3. Opening: still in book when the plan died?
4. One “if I reach this structure again…” rule.
5. Save the PGN to a study chapter.

## Unlimited free matters

If review costs money, you’ll skip it after losses — exactly when you need it most.
`,
  },
  {
    slug: "play-chess-with-friends-online-free",
    title: "How to Play Chess with Friends Online for Free (No Download)",
    description:
      "Create a private room, share a code, and play live blitz with clocks — the fastest free multiplayer loop on Aether.",
    date: "2026-07-01",
    tags: ["Multiplayer", "Guides"],
    readMinutes: 4,
    keywords: [
      "play chess with friends online free",
      "private chess room",
      "online chess code",
    ],
    body: `
## Skip the matchmaking lottery

Sometimes you don’t want a random 3+0. You want **your friend**, right now.

## The 30-second setup

1. Open **Live multiplayer** on Aether.
2. Enter a display name → **Create room**.
3. Copy the invite link (or the 6-character code).
4. Friend opens the link → game starts with live clocks.

## Why rooms beat “just Discord screen share”

- Legal-move UI and last-move sounds
- Shared FEN so both boards match
- Resign / end states without “wait, was that checkmate?”

## Tips for club nights

- Use a shared time control everyone knows (5+0 is the default).
- After the game, paste the move list into **Analyze** for a free review.
- Add each other with **friend codes** on the ladder so next week’s rematch is one click away.

## Free forever for the core loop

Rooms don’t require Premium. Growth comes from inviting people — not locking the board.
`,
  },
  {
    slug: "shareable-chess-scout-cards",
    title: "Shareable Chess Scout Cards: Prep That Travels on Social Media",
    description:
      "Turn opponent Oracle reports into public cards your friends can open — free viral growth for serious prep.",
    date: "2026-07-08",
    tags: ["Scout", "Growth"],
    readMinutes: 5,
    keywords: ["chess scout report", "opponent prep card", "chess stalker alternative"],
    body: `
## Prep is better when it’s public

Private notes die in notebooks. A **Scout card** is a link: Oracle score, prep score, openings, and one tip your teammates can open instantly.

## How to publish

1. Run **Scout** on a Chess.com or Lichess username.
2. Hit **Share card**.
3. Copy the link or post it.

## What shows on the card

- Oracle / Prep / Stalker+ scores
- Win rate snapshot and games analyzed
- Top openings by color
- One prep tip

## Club & team use cases

- Captain posts cards for the next Swiss round
- Streamer pins a card for tonight’s opponent
- Study groups compare dossiers side by side

## Ethics note

Public games are public. Don’t harass people — use cards to **prepare**, not to pile on.
`,
  },
];

export function getPost(slug: string) {
  return POSTS.find((p) => p.slug === slug) ?? null;
}

export function allPosts() {
  return [...POSTS].sort((a, b) => (a.date < b.date ? 1 : -1));
}
