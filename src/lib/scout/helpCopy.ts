/** Plain-language Scout glossary. Shown on the “i” buttons. */

export const SCORE_HELP: Record<string, { title: string; body: string }> = {
  Oracle: {
    title: "Oracle score",
    body: "How useful this report is — not their rating, and not a promise you will win. High means we found clear habits you can prepare against. Low means their games were mixed or too few to trust.",
  },
  Prep: {
    title: "Prep score",
    body: "How much you gain by studying them before the game. High means they repeat weak openings or the same mistakes. Low means they mix things up, so extra homework helps less.",
  },
  "Stalker+": {
    title: "Predictability score",
    body: "How often they play the same ideas. High means you can guess their first moves and practice those lines. Low means they surprise you more often.",
  },
  Entropy: {
    title: "Variety score",
    body: "How mixed their openings are. Low variety: they play the same systems — easy to prepare. High variety: they change openings — harder to lock onto one line.",
  },
  "Prep Score": {
    title: "Prep score",
    body: "How much you gain by studying them before the game. High means they repeat weak openings or the same mistakes.",
  },
  "Stalker+ Score": {
    title: "Predictability score",
    body: "How often they play the same ideas. High means you can guess their first moves and practice those lines.",
  },
};

export const BREAKDOWN_HELP: Record<string, { title: string; body: string }> = {
  "Opening holes": {
    title: "Opening holes",
    body: "Openings they score poorly in. A high number here is good for you: you can steer the game into a line they mishandle.",
  },
  "Tilt / rematch": {
    title: "Tilt after a loss",
    body: "Whether they play worse right after losing. If this is high, offer a rematch — they often rush and blunder.",
  },
  "Conversion leaks": {
    title: "Throwing away wins",
    body: "How often they were better and still lost or drew. If this is high, keep the game going when they slip — they struggle to finish.",
  },
  "Phase blunders": {
    title: "When they blunder",
    body: "Which part of the game they err most: opening (first ~12 moves), middlegame, or endgame. Attack them in that phase.",
  },
  "Clock fragility": {
    title: "Time trouble",
    body: "How badly they play when the clock is low. High means they collapse in scrambles — use a time control that keeps the game long enough to pressure them.",
  },
  "Color imbalance": {
    title: "White vs Black",
    body: "Whether they are much weaker with one color. If they struggle as Black, take White when you can.",
  },
  "Sample power": {
    title: "How many games we used",
    body: "How large the sample is. More games = a more reliable report. A tiny sample is only a hint, not a full dossier.",
  },
};

export const METRIC_HELP: Record<string, { title: string; body: string }> = {
  "Collapse rate": {
    title: "Collapse rate",
    body: "How often they lose a position they were winning or equal. High means they throw games — stay patient and keep asking questions.",
  },
  "Comeback rate": {
    title: "Comeback rate",
    body: "How often they save a lost position. High means they fight back — do not relax when you are winning.",
  },
  "Steal rate": {
    title: "Comeback rate",
    body: "How often they save a lost position. High means they fight back — do not relax when you are winning.",
  },
  "When ahead": {
    title: "When they are winning",
    body: "Their results from better positions. Few wins here means they struggle to convert. Trade into an endgame or keep the pressure on.",
  },
  "When behind": {
    title: "When they are losing",
    body: "Their results from worse positions. Many wins here means they swindle — stay alert until the game is over.",
  },
  "Style radar": {
    title: "Playing style",
    body: "A simple picture of their taste: attack, speed, endgames, and so on. Use it to choose a plan they dislike.",
  },
  "Piece DNA": {
    title: "Favorite pieces",
    body: "Which pieces they move often, and which they leave hanging. Aim trades and tactics at the piece they mishandle.",
  },
  "Prep pack": {
    title: "Prep ideas",
    body: "Five concrete things to do in your next game. Start at #1 — it is the highest-confidence idea from their games.",
  },
  "Trust level": {
    title: "How much to trust this",
    body: "Based on how many recent games we have. High trust: follow the plan. Low trust: treat it as a sketch, not a guarantee.",
  },
  "Game plan": {
    title: "Simple game plan",
    body: "Practical advice for your next game: which color, time control, opening, and mindset. Read this first, then the numbers.",
  },
  "Converting wins": {
    title: "Finishing games",
    body: "Whether they close out winning positions or throw them. High collapse = keep playing; they often gift the point.",
  },
  "Extra stats": {
    title: "Habit details",
    body: "Smaller habits from their games — early queens, trades, checks. Use them only after the main game plan.",
  },
};

export const EXTRA_HELP: Record<string, string> = {
  "Early queen outings":
    "How often they bring the queen out in the first few moves. If this is high, develop and kick the queen with tempo.",
  "Queen trade rate":
    "How often both queens come off. High: they are happy in queenless games. Low: they keep the queen — you can offer or avoid the trade on purpose.",
  "Sac wins":
    "Games they won after giving up material. High means they like risky sacrifices — stay calm and take the free piece if it is sound.",
  "King walks":
    "How often their king walks into the open. You can hunt it with checks if this number is high.",
  "Pawn storm":
    "How aggressively they push pawns toward the enemy king. Meet it by opening the center or counterattacking.",
  "Check density":
    "How often they give check. High: they play forcing chess. Low: they prefer quiet improving moves.",
  "Capture density":
    "How often they take pieces. High: they look for tactics. Low: they like slow maneuvering.",
  "Quiet bias":
    "How often they play non-forcing moves. High: they dislike chaos — you can sharpen the position.",
  "Opp. castling":
    "How often the two kings sit on opposite sides. Opposite-side games usually mean pawn races — be ready to attack first.",
  "Q-trade avoid":
    "How hard they try to keep queens on. High: they want attacking chances. Trading queens can take the sting out of their play.",
  "En passant rate":
    "How often they use the en passant rule. Mostly flavor — not a main prep point.",
  Underpromos:
    "How often they promote a pawn to something other than a queen. Rare; ignore unless it shows up in a specific endgame.",
};

export const PLAN_HELP: Record<string, string> = {
  Color: "If you can choose a color, this is the side that historically scores better against them.",
  "Time control":
    "Bullet is under 3 minutes, blitz is 3–10, rapid is longer. Pick the speed where they play worse.",
  Opening: "What to play in the first 8–12 moves, based on openings they mishandle.",
  Middlegame: "How to play after the opening: attack, trade, or squeeze, based on their habits.",
  Endgame: "Advice for when few pieces remain — king activity, passed pawns, and conversion.",
  Mindset: "How they react after a win or a loss. Use rematches or take a break accordingly.",
};
