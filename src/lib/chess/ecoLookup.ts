import book from "./ecoBook.json" with { type: "json" };

export type EcoEntry = {
  eco: string;
  name: string;
  sans: string[];
};

export type NamedOpening = {
  eco?: string;
  /** Full official name, e.g. "Sicilian Defense: Najdorf Variation". */
  name: string;
  family: string;
  variation: string | null;
  ply: number;
};

export type ResolvedOpening = NamedOpening & {
  white: NamedOpening;
  black: NamedOpening;
};

type BookJson = {
  source: string;
  count: number;
  entries: [eco: string, name: string, key: string][];
};

const data = book as BookJson;

function splitName(name: string): { family: string; variation: string | null } {
  const i = name.indexOf(":");
  if (i < 0) return { family: name, variation: null };
  const family = name.slice(0, i).trim();
  const variation = name.slice(i + 1).trim();
  return { family, variation: variation || null };
}

function toNamed(eco: string, name: string, ply: number): NamedOpening {
  const { family, variation } = splitName(name);
  return { eco, name, family, variation, ply };
}

const STARTING: NamedOpening = {
  name: "Starting position",
  family: "Starting position",
  variation: null,
  ply: 0,
};

function familyLooksLikeDefense(family: string) {
  return /Defense|Countergambit|Counterattack|Declined/i.test(family);
}

/** chess.js may add + # ! ? — the ECO book never does. */
export function normalizeSan(san: string) {
  return san.replace(/[+#?!]+$/g, "").replace(/^=/, "");
}

export function normalizeSans(sans: string[]) {
  return sans.map(normalizeSan);
}

const FIRST_MOVE: Record<string, { name: string; eco: string }> = {
  e4: { name: "King's Pawn Game", eco: "B00" },
  d4: { name: "Queen's Pawn Game", eco: "A40" },
  c4: { name: "English Opening", eco: "A10" },
  Nf3: { name: "Zukertort Opening", eco: "A04" },
  g3: { name: "Hungarian Opening", eco: "A00" },
  b3: { name: "Nimzo-Larsen Attack", eco: "A01" },
  f4: { name: "Bird Opening", eco: "A02" },
  Nc3: { name: "Van Geet Opening", eco: "A00" },
  b4: { name: "Polish Opening", eco: "A00" },
  e3: { name: "Van't Kruijs Opening", eco: "A00" },
  d3: { name: "Mieses Opening", eco: "A00" },
  a3: { name: "Anderssen's Opening", eco: "A00" },
  a4: { name: "Ware Opening", eco: "A00" },
  h3: { name: "Clemenz Opening", eco: "A00" },
  h4: { name: "Kádas Opening", eco: "A00" },
  c3: { name: "Saragossa Opening", eco: "A00" },
  f3: { name: "Barnes Opening", eco: "A00" },
  g4: { name: "Grob Opening", eco: "A00" },
  Na3: { name: "Sodium Attack", eco: "A00" },
  Nh3: { name: "Amar Opening", eco: "A00" },
};

const TWO_MOVE: Record<string, { name: string; eco: string }> = {
  "e4 e5": { name: "Open Game", eco: "C20" },
  "e4 c5": { name: "Sicilian Defense", eco: "B20" },
  "e4 e6": { name: "French Defense", eco: "C00" },
  "e4 c6": { name: "Caro-Kann Defense", eco: "B10" },
  "e4 d5": { name: "Scandinavian Defense", eco: "B01" },
  "e4 d6": { name: "Pirc Defense", eco: "B07" },
  "e4 Nf6": { name: "Alekhine Defense", eco: "B02" },
  "e4 g6": { name: "Modern Defense", eco: "B06" },
  "e4 Nc6": { name: "Nimzowitsch Defense", eco: "B00" },
  "d4 d5": { name: "Queen's Pawn Game", eco: "D00" },
  "d4 Nf6": { name: "Indian Defense", eco: "A45" },
  "d4 f5": { name: "Dutch Defense", eco: "A80" },
  "d4 e6": { name: "Horwitz Defense", eco: "A40" },
  "d4 g6": { name: "Modern Defense", eco: "A40" },
  "d4 c5": { name: "Benoni Defense: Old Benoni", eco: "A43" },
  "d4 d6": { name: "Queen's Pawn Game", eco: "A41" },
  "c4 e5": { name: "English Opening: King's English Variation", eco: "A20" },
  "c4 c5": { name: "English Opening: Symmetrical Variation", eco: "A30" },
  "c4 Nf6": { name: "English Opening: Anglo-Indian Defense", eco: "A15" },
  "c4 e6": { name: "English Opening: Agincourt Defense", eco: "A13" },
  "c4 c6": { name: "English Opening: Caro-Kann Defensive System", eco: "A11" },
  "Nf3 d5": { name: "Zukertort Opening", eco: "A06" },
  "Nf3 Nf6": { name: "Zukertort Opening", eco: "A05" },
  "Nf3 c5": { name: "Zukertort Opening: Sicilian Invitation", eco: "A04" },
};

function namedFromTable(hit: { name: string; eco: string }, ply: number): NamedOpening {
  return toNamed(hit.eco, hit.name, ply);
}

let map: Map<string, EcoEntry> | null = null;
let listCache: EcoEntry[] | null = null;

function ensure() {
  if (map) return map;
  map = new Map();
  for (const [eco, name, key] of data.entries) {
    map.set(key, { eco, name, sans: key.split(" ") });
  }
  return map;
}

export function ecoSource() {
  return { source: data.source, count: data.count };
}

export function allEcoOpenings(): EcoEntry[] {
  if (listCache) return listCache;
  listCache = data.entries.map(([eco, name, key]) => ({
    eco,
    name,
    sans: key.split(" "),
  }));
  return listCache;
}

export function openingsByFamily(): Map<string, EcoEntry[]> {
  const grouped = new Map<string, EcoEntry[]>();
  for (const e of allEcoOpenings()) {
    const family = splitName(e.name).family;
    const arr = grouped.get(family);
    if (arr) arr.push(e);
    else grouped.set(family, [e]);
  }
  return grouped;
}

export function searchEcoOpenings(query: string, limit = 80): EcoEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return allEcoOpenings()
      .filter((e) => e.sans.length <= 6)
      .slice(0, limit);
  }
  const tokens = q.split(/\s+/).filter(Boolean);
  const out: EcoEntry[] = [];
  for (const e of allEcoOpenings()) {
    const hay = `${e.eco} ${e.name} ${e.sans.join(" ")}`.toLowerCase();
    if (tokens.every((t) => hay.includes(t))) {
      out.push(e);
      if (out.length >= limit) break;
    }
  }
  return out;
}

export function findEcoByCode(eco: string): EcoEntry | null {
  const code = eco.trim().toUpperCase();
  if (!code) return null;
  let best: EcoEntry | null = null;
  for (const e of allEcoOpenings()) {
    if (e.eco !== code) continue;
    if (!best || e.sans.length < best.sans.length) best = e;
  }
  return best;
}

/** Longest official name for this move list (prefix match). */
export function matchEco(sans: string[]): NamedOpening | null {
  const clean = normalizeSans(sans);
  if (!clean.length) return null;
  const index = ensure();
  for (let i = clean.length; i >= 1; i--) {
    const hit = index.get(clean.slice(0, i).join(" "));
    if (hit) return toNamed(hit.eco, hit.name, i);
  }
  if (clean.length >= 2) {
    const two = TWO_MOVE[`${clean[0]} ${clean[1]}`];
    if (two) return namedFromTable(two, 2);
  }
  const one = FIRST_MOVE[clean[0]];
  if (one) return namedFromTable(one, 1);
  return null;
}

/** Exact name after one extra move, if that line is in the world book. */
export function nameAfterMove(sans: string[], nextSan: string): NamedOpening | null {
  return matchEco([...sans, nextSan]);
}

export function resolveOpening(
  sans: string[],
  explorerName?: { eco?: string; name?: string } | null,
): ResolvedOpening {
  const clean = normalizeSans(sans);
  if (!clean.length) {
    return { ...STARTING, white: STARTING, black: STARTING };
  }

  const index = ensure();
  const trail: NamedOpening[] = [];
  for (let i = 1; i <= clean.length; i++) {
    const key = clean.slice(0, i).join(" ");
    const hit = index.get(key);
    if (hit) trail.push(toNamed(hit.eco, hit.name, i));
    else if (i === 1 && FIRST_MOVE[clean[0]]) trail.push(namedFromTable(FIRST_MOVE[clean[0]], 1));
    else if (i === 2 && TWO_MOVE[key]) trail.push(namedFromTable(TWO_MOVE[key], 2));
  }

  let current = trail[trail.length - 1] ?? matchEco(clean);
  if (explorerName?.name) {
    const deeper = toNamed(explorerName.eco || current?.eco || "", explorerName.name, clean.length);
    if (!current || deeper.name.length >= current.name.length || current.name === "Unknown opening") {
      current = deeper;
    }
  }

  if (!current) {
    const one = FIRST_MOVE[clean[0]];
    current = one
      ? namedFromTable(one, 1)
      : { name: `${clean.join(" ")}`, family: "Unnamed line", variation: null, ply: clean.length };
  }

  const firstMove = FIRST_MOVE[clean[0]];
  const whiteBase = firstMove ? namedFromTable(firstMove, 1) : trail[0] ?? current;
  let white = whiteBase;
  for (const t of trail) {
    if (t.ply % 2 === 1 && !familyLooksLikeDefense(t.family)) white = t;
  }
  if (current.ply >= 1 && !familyLooksLikeDefense(current.family)) {
    white = { ...current, variation: current.variation };
  }

  const two = clean.length >= 2 ? TWO_MOVE[`${clean[0]} ${clean[1]}`] : null;
  let black: NamedOpening = two ? namedFromTable(two, 2) : STARTING;
  for (const t of [current, ...trail].reverse()) {
    if (t.ply < 2) continue;
    if (familyLooksLikeDefense(t.family)) {
      black = t;
      break;
    }
    if (t.variation && /Defense|Countergambit|Counterattack/i.test(t.variation)) {
      const piece = t.variation.split(",")[0].trim();
      black = {
        eco: t.eco,
        name: piece,
        family: piece,
        variation: t.variation.includes(",") ? t.variation.slice(t.variation.indexOf(",") + 1).trim() : null,
        ply: t.ply,
      };
      break;
    }
  }
  if (black.ply === 0 && clean.length >= 2) {
    black =
      trail.find((t) => t.ply === 2) ??
      (two ? namedFromTable(two, 2) : { ...current, ply: 2 });
  }

  return { ...current, white, black };
}

export function splitOpeningName(name: string) {
  return splitName(name);
}
