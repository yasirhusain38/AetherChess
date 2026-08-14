export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  readMinutes: number;
  /** SEO keywords */
  keywords: string[];
  body: string; // markdown-ish; use {{explorer}} to embed Opening Explorer
  embedExplorer?: boolean;
  /** SAN path so the embedded explorer opens on the article's opening */
  explorerSans?: string[];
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
  {
    slug: "italian-game-opening-guide",
    title: "Italian Game Opening Guide: Plans After 1.e4 e5 2.Nf3 Nc6 3.Bc4",
    description:
      "Free Italian Game (Giuoco Piano / Two Knights) guide with typical plans, traps, and a live statistical explorer.",
    date: "2026-08-02",
    tags: ["Openings", "Guides"],
    readMinutes: 8,
    keywords: [
      "italian game chess",
      "giuoco piano guide",
      "two knights defense",
      "1.e4 e5 opening",
    ],
    embedExplorer: true,
    explorerSans: ["e4", "e5", "Nf3", "Nc6", "Bc4"],
    body: `
## Why the Italian still wins club games

The Italian (1.e4 e5 2.Nf3 Nc6 3.Bc4) develops fast, eyes f7, and avoids the Berlin endgame. At club level, **plans beat memorized trees**.

## The two main branches

- **Giuoco Piano** 3…Bc5 — fight for d4 with c3, or play a quiet Italian with d3.
- **Two Knights** 3…Nf6 — accept a fight (4.Ng5) or stay solid with 4.d3.

## Plans as White

1. Castle, play c3 and d4 (or d3 then c3).
2. Don’t rush Ng5 unless you know the Fried Liver.
3. If Black plays …a6 and …Ba7, expand on the queenside or break with d4.

## Plans as Black

1. Challenge the center with …d6 and …Nf6.
2. Meet c3-d4 with …exd4 and active pieces, not a passive retreat.
3. Know one line vs 4.Ng5 — even if you decline the Fried Liver.

## Practice loop

Play the line vs a bot, then review. Scout opponents who always play 3.Bc4 and train a Twin.

{{explorer}}

Explore the live database from the starting position above, then drill the same line in Opening Trainer.
`,
  },
  {
    slug: "sicilian-defense-opening-guide",
    title: "Sicilian Defense Guide: How Club Players Should Meet 1.e4 c5",
    description:
      "Practical Sicilian Defense guide — Open Sicilian vs anti-Sicilians, with a free explorer for move stats.",
    date: "2026-08-02",
    tags: ["Openings", "Guides"],
    readMinutes: 8,
    keywords: ["sicilian defense guide", "how to play the sicilian", "1.e4 c5 chess"],
    embedExplorer: true,
    explorerSans: ["e4", "c5"],
    body: `
## The idea

1…c5 fights for d4 without committing the e-pawn. You get imbalanced positions and winning chances with Black — and more theory than a Caro-Kann.

## If you are White

- **Open Sicilian** 2.Nf3 and 3.d4 — most ambitious.
- **Alapin** 2.c3 or **Rossolimo** 3.Bb5 — less theory, still bite.

## If you are Black

Pick **one** system: Najdorf, Dragon, Classical, or Taimanov. Mixing them in blitz is how ratings leak.

## Club-level advice

Don’t memorize 20 moves. Learn: pawn breaks (…d5 or …e5), where the king lives, and which piece recaptures on d4.

{{explorer}}

Filter the explorer by blitz and your rating band, then save a Twin of a Sicilian specialist.
`,
  },
  {
    slug: "ruy-lopez-opening-guide",
    title: "Ruy Lopez Opening Guide: Main Ideas After 3.Bb5",
    description:
      "Ruy Lopez (Spanish) plans for White and Black — Morphy, Berlin, and Exchange — plus a live explorer.",
    date: "2026-08-01",
    tags: ["Openings", "Guides"],
    readMinutes: 7,
    keywords: ["ruy lopez guide", "spanish opening chess", "berlin defense chess"],
    embedExplorer: true,
    explorerSans: ["e4", "e5", "Nf3", "Nc6", "Bb5"],
    body: `
## Why masters love the Spanish

3.Bb5 pressures e5 and prepares a long squeeze. You can play for a kingside attack **or** a better endgame.

## Black’s big choices

- **Morphy** 3…a6 4.Ba4 Nf6 — the main highway.
- **Berlin** 3…Nf6 — solid, often ends in a queenless fight.
- **Steinitz / Classical** — less theory, more cramped.

## White’s plan in a sentence

Castle, play c3 and d4, park a knight on f5 or a rook on e1, and don’t rush the bishop trade on c6 unless the structure favors you.

{{explorer}}

Use the explorer to see how often 3…a6 scores vs 3…Nf6 at your rating.
`,
  },
  {
    slug: "london-system-opening-guide",
    title: "London System Guide: A Reliable 1.d4 Setup (and How to Fight It)",
    description:
      "London System ideas for White, and a practical Black toolkit — with statistical explorer attached.",
    date: "2026-08-01",
    tags: ["Openings", "Guides"],
    readMinutes: 6,
    keywords: ["london system chess guide", "how to play the london", "beat the london system"],
    embedExplorer: true,
    explorerSans: ["d4", "d5", "Bf4"],
    body: `
## The appeal

Bf4, Nf3, e3, c3 — you can play the London against almost anything. That is also the trap: **same setup, different pawn breaks**.

## White must know

- When to play Ne5 and Qf3/h4 (attacking).
- When to play c4 instead of c3 (more space).
- Don’t auto-pilot if Black plays …c5 and …Qb6.

## Black’s simple recipe

Strike with …c5, develop the light-squared bishop before …e6, and don’t fear Bf4 — challenge it with …Nh5 or …Bd6 when safe.

{{explorer}}

Compare 2.Bf4 vs 2.Nf3 frequencies, then drill one Black line in Opening Trainer.
`,
  },
  {
    slug: "chess-rating-milestones-1200-to-1800",
    title: "Chess Rating Milestones: What to Study from 1200 to 1800",
    description:
      "A free milestone guide — tactics, openings, and endgames that actually move ratings from 1200 through 1800.",
    date: "2026-08-03",
    tags: ["Improvement", "Guides"],
    readMinutes: 7,
    keywords: [
      "how to get to 1400 chess",
      "chess rating milestones",
      "1200 to 1800 chess study plan",
    ],
    body: `
## 1200–1400: stop hanging pieces

- Puzzle Storm daily (10 minutes).
- After every loss, run a free review and extract **one** hanging-piece lesson.
- Openings: one line as White, two as Black. No repertoire bloat.

## 1400–1600: calculation + conversion

- Train **puzzles from your games** (blunders become tactics).
- Learn rook endings (Lucena / Philidor ideas).
- Scout weekend opponents; play a Twin Bot in their pet line.

## 1600–1800: plans, not just tactics

- Supercoach weakness dashboard: which phase leaks?
- Explorer: what does 1800+ play in your main positions?
- Keep a study of **your** critical moments, not random GM games.

## The Aether loop

Import → Review → Personal puzzles → Scout/Twin → Play. Repeat weekly. Ratings move when the loop is automatic, not when you buy another course.
`,
  },
  {
    slug: "aimchess-alternative-free",
    title: "Aimchess Alternative: Free Weakness Dashboard Without a Subscription",
    description:
      "Aimchess sells personalized training. Aether builds the same loop from your games — mistakes become puzzles, Supercoach shows the leaks, all free.",
    date: "2026-08-10",
    tags: ["Guides", "Platforms"],
    readMinutes: 6,
    keywords: [
      "aimchess alternative",
      "aimchess vs aether",
      "free chess weakness trainer",
      "personalized chess training free",
    ],
    body: `
## What Aimchess is good at

Aimchess popularized **training from your own games**: detect leaks, serve puzzles, track a plan. That loop is right.

## What you should not pay rent for

If the data is *your* PGN, the plan should not expire with a card. Aether keeps the pipeline free:

1. Import or play.
2. Review grades every move.
3. Blunders become **puzzles from your games**.
4. Supercoach charts which phase leaks (opening, tactics, endgame).
5. Scout + Twin so the next opponent is a rehearsal, not a surprise.

## Honest gaps

Aimchess has a long-running branded course catalog. Aether does not sell courses. Use Chessable or a coach if you want a authored MoveTrainer book — then review and scout here.

## Try the free loop

Open Supercoach after three reviewed games. The dashboard is the Aimchess-style “what to study today,” without a paywall on the diagnosis.
`,
  },
  {
    slug: "chessable-alternative-free",
    title: "Chessable Alternative: Drill Openings Free (Then Check the Live Stats)",
    description:
      "Chessable MoveTrainer is excellent — and paid. Aether’s Opening Trainer + live explorer cover the free path: drill a line, then see how it scores at your rating.",
    date: "2026-08-10",
    tags: ["Openings", "Platforms"],
    readMinutes: 6,
    keywords: [
      "chessable alternative",
      "free opening trainer",
      "movetrainer alternative",
      "chessable vs aether",
    ],
    body: `
## Chessable’s edge

Spaced repetition on authored repertoires is still the gold standard for **remembering** a book. If you bought a course, keep it.

## The free complementary stack

Aether is the other half of opening work:

- **Opening Trainer** — drill your own SAN lines, no course unlock.
- **Explorer** — Lichess + masters stats, rating and time-control filters.
- **Review** — see where you actually left book in real games.
- **Twin Bot** — play the line against a human-style clone, not a perfect engine.

## When to use which

Buy Chessable when you want a titled author’s tree. Use Aether when you want to **test** that tree against live frequencies and your own games.

## Start here

Pick one opening guide on this blog (Italian, Sicilian, Ruy, London), walk the explorer, then save the line in Opening Trainer.
`,
  },
];

export function getPost(slug: string) {
  return POSTS.find((p) => p.slug === slug) ?? null;
}

export function allPosts() {
  return [...POSTS].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function relatedPosts(slug: string, n = 3) {
  const post = getPost(slug);
  const rest = allPosts().filter((p) => p.slug !== slug);
  if (!post) return rest.slice(0, n);
  return [...rest]
    .sort((a, b) => {
      const sa = a.tags.filter((t) => post.tags.includes(t)).length;
      const sb = b.tags.filter((t) => post.tags.includes(t)).length;
      if (sb !== sa) return sb - sa;
      return a.date < b.date ? 1 : -1;
    })
    .slice(0, n);
}
