import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";

export interface ArenaPlayer {
  id: string;
  name: string;
  rating: number;
  score: number;
  games: number;
  streak: number;
  lastGameAt: number;
}

export interface ArenaEvent {
  id: string;
  name: string;
  timeControl: string;
  /** minutes */
  durationMin: number;
  startsAt: number;
  endsAt: number;
  players: Record<string, ArenaPlayer>;
  status: "open" | "live" | "finished";
}

const DATA = path.join(process.cwd(), ".data");
const FILE = path.join(DATA, "arenas.json");

type Store = { arenas: Record<string, ArenaEvent> };

async function ensure() {
  await fs.mkdir(DATA, { recursive: true });
  try {
    await fs.access(FILE);
  } catch {
    const now = Date.now();
    const seed: Store = {
      arenas: {
        daily: {
          id: "daily",
          name: "Daily Blitz Arena",
          timeControl: "3+2",
          durationMin: 60,
          startsAt: now - 5 * 60_000,
          endsAt: now + 55 * 60_000,
          players: {},
          status: "live",
        },
        rapid: {
          id: "rapid",
          name: "Evening Rapid Arena",
          timeControl: "10+0",
          durationMin: 90,
          startsAt: now + 2 * 3600_000,
          endsAt: now + 3.5 * 3600_000,
          players: {},
          status: "open",
        },
      },
    };
    await fs.writeFile(FILE, JSON.stringify(seed), "utf8");
  }
}

async function read(): Promise<Store> {
  await ensure();
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Store;
  } catch {
    return { arenas: {} };
  }
}

async function write(s: Store) {
  await ensure();
  await fs.writeFile(FILE, JSON.stringify(s), "utf8");
}

function refreshStatus(a: ArenaEvent): ArenaEvent {
  const now = Date.now();
  if (now > a.endsAt) a.status = "finished";
  else if (now >= a.startsAt) a.status = "live";
  else a.status = "open";
  return a;
}

export async function listArenas() {
  const s = await read();
  return Object.values(s.arenas)
    .map(refreshStatus)
    .sort((a, b) => a.startsAt - b.startsAt)
    .map((a) => ({
      ...a,
      playerCount: Object.keys(a.players).length,
      standings: Object.values(a.players)
        .sort((x, y) => y.score - x.score || y.streak - x.streak)
        .slice(0, 20),
    }));
}

export async function joinArena(arenaId: string, name: string, rating: number) {
  const s = await read();
  let a = s.arenas[arenaId];
  if (!a) throw new Error("Arena not found");
  a = refreshStatus(a);
  if (a.status === "finished") throw new Error("Arena finished");
  const id = randomBytes(4).toString("hex");
  // reuse by name if already joined
  const existing = Object.values(a.players).find(
    (p) => p.name.toLowerCase() === name.toLowerCase(),
  );
  if (existing) {
    return { arena: a, playerId: existing.id, player: existing };
  }
  const player: ArenaPlayer = {
    id,
    name: name.slice(0, 24) || "Player",
    rating,
    score: 0,
    games: 0,
    streak: 0,
    lastGameAt: 0,
  };
  a.players[id] = player;
  s.arenas[arenaId] = a;
  await write(s);
  return { arena: a, playerId: id, player };
}

export async function reportArenaGame(
  arenaId: string,
  playerId: string,
  result: "win" | "draw" | "loss",
) {
  const s = await read();
  const a = s.arenas[arenaId];
  if (!a) throw new Error("Arena not found");
  const p = a.players[playerId];
  if (!p) throw new Error("Not joined");
  const pts = result === "win" ? 2 : result === "draw" ? 1 : 0;
  p.score += pts;
  p.games += 1;
  p.streak = result === "win" ? p.streak + 1 : 0;
  p.lastGameAt = Date.now();
  // streak bonus after 3 wins
  if (p.streak > 0 && p.streak % 3 === 0) p.score += 1;
  a.players[playerId] = p;
  s.arenas[arenaId] = a;
  await write(s);
  return p;
}

export async function getArena(id: string) {
  const s = await read();
  const a = s.arenas[id];
  if (!a) return null;
  return refreshStatus({ ...a });
}
