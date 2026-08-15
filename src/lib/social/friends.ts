import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";

export interface PublicProfile {
  code: string;
  name: string;
  rating: number;
  xp: number;
  streak: number;
  games: number;
  updatedAt: number;
}

const DATA = path.join(process.cwd(), ".data");
const FILE = path.join(DATA, "leaderboard.json");

type Store = {
  profiles: Record<string, PublicProfile>;
};

async function ensure() {
  await fs.mkdir(DATA, { recursive: true });
  try {
    await fs.access(FILE);
  } catch {
    await fs.writeFile(FILE, JSON.stringify({ profiles: {} }), "utf8");
  }
}

async function read(): Promise<Store> {
  await ensure();
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Store;
  } catch {
    return { profiles: {} };
  }
}

async function write(s: Store) {
  await ensure();
  await fs.writeFile(FILE, JSON.stringify(s), "utf8");
}

export async function upsertProfile(input: {
  code?: string;
  name: string;
  rating: number;
  xp?: number;
  streak?: number;
  games?: number;
}) {
  const store = await read();
  const code = (input.code || randomBytes(3).toString("hex").toUpperCase()).toUpperCase();
  const prev = store.profiles[code];
  store.profiles[code] = {
    code,
    name: input.name.slice(0, 24),
    rating: Math.round(input.rating),
    xp: input.xp ?? prev?.xp ?? 40,
    streak: input.streak ?? prev?.streak ?? 1,
    games: input.games ?? prev?.games ?? 0,
    updatedAt: Date.now(),
  };
  await write(store);
  return store.profiles[code];
}

export async function getLeaderboard(limit = 50) {
  const store = await read();
  return Object.values(store.profiles)
    .sort((a, b) => b.rating - a.rating || b.xp - a.xp)
    .slice(0, limit);
}

export async function getProfilesByCodes(codes: string[]) {
  const store = await read();
  return codes
    .map((c) => store.profiles[c.toUpperCase()])
    .filter(Boolean) as PublicProfile[];
}

export async function getProfile(code: string) {
  const store = await read();
  return store.profiles[code.toUpperCase()] ?? null;
}
