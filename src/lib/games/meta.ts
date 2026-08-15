import { lsGet, lsSet } from "@/lib/storage/scope";

const KEY = "aether.gameMeta.v1";

export interface GameMeta {
  tags: string[];
  folder: string;
  favorite: boolean;
  notes: string;
}

type Bag = Record<string, GameMeta>;

function empty(): GameMeta {
  return { tags: [], folder: "", favorite: false, notes: "" };
}

let bagCache: { raw: string | null; bag: Bag } | null = null;

function read(): Bag {
  if (typeof window === "undefined") return {};
  try {
    const raw = lsGet(KEY);
    if (bagCache && bagCache.raw === raw) return bagCache.bag;
    const bag = raw ? (JSON.parse(raw) as Bag) : {};
    bagCache = { raw, bag };
    return bag;
  } catch {
    return {};
  }
}

function write(bag: Bag) {
  const raw = JSON.stringify(bag);
  lsSet(KEY, raw);
  bagCache = { raw, bag };
}

export function getGameMeta(id: string): GameMeta {
  return { ...empty(), ...(read()[id] || {}) };
}

export function setGameMeta(id: string, partial: Partial<GameMeta>) {
  const bag = read();
  bag[id] = { ...empty(), ...bag[id], ...partial };
  write(bag);
  return bag[id];
}

export function listFolders(): string[] {
  const set = new Set<string>();
  for (const m of Object.values(read())) {
    if (m.folder) set.add(m.folder);
  }
  return [...set].sort();
}

export function exportPgnBundle(pgns: string[]) {
  return pgns.join("\n\n");
}
