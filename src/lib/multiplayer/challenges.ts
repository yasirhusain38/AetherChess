import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import { createRoom, joinRoom, type MpRoom } from "./store";

export interface Challenge {
  id: string;
  fromName: string;
  fromRating: number;
  timeControl: string;
  rated: boolean;
  message?: string;
  createdAt: number;
  expiresAt: number;
  /** filled when accepted */
  roomId?: string;
  roomCode?: string;
  hostPlayerId?: string;
  joinerPlayerId?: string;
  status: "open" | "accepted" | "expired";
}

const DATA = path.join(process.cwd(), ".data");
const FILE = path.join(DATA, "challenges.json");

type Store = { items: Record<string, Challenge> };

async function ensure() {
  await fs.mkdir(DATA, { recursive: true });
  try {
    await fs.access(FILE);
  } catch {
    await fs.writeFile(FILE, JSON.stringify({ items: {} }), "utf8");
  }
}

async function read(): Promise<Store> {
  await ensure();
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Store;
  } catch {
    return { items: {} };
  }
}

async function write(s: Store) {
  await ensure();
  const now = Date.now();
  for (const id of Object.keys(s.items)) {
    if (now > s.items[id].expiresAt && s.items[id].status === "open") {
      s.items[id].status = "expired";
    }
  }
  // prune old
  const keep = Object.values(s.items)
    .filter((c) => now - c.createdAt < 24 * 3600_000)
    .slice(0, 200);
  const next: Store = { items: {} };
  for (const c of keep) next.items[c.id] = c;
  await fs.writeFile(FILE, JSON.stringify(next), "utf8");
}

export async function createChallenge(opts: {
  fromName: string;
  fromRating: number;
  timeControl?: string;
  rated?: boolean;
  message?: string;
}) {
  const s = await read();
  const id = randomBytes(5).toString("hex");
  const ch: Challenge = {
    id,
    fromName: opts.fromName.slice(0, 24) || "Player",
    fromRating: opts.fromRating,
    timeControl: opts.timeControl || "5+0",
    rated: opts.rated ?? true,
    message: opts.message?.slice(0, 120),
    createdAt: Date.now(),
    expiresAt: Date.now() + 2 * 3600_000,
    status: "open",
  };
  s.items[id] = ch;
  await write(s);
  return ch;
}

export async function getChallenge(id: string) {
  const s = await read();
  const ch = s.items[id];
  if (!ch) return null;
  if (Date.now() > ch.expiresAt && ch.status === "open") {
    ch.status = "expired";
    s.items[id] = ch;
    await write(s);
  }
  return ch;
}

/** Accept: host creates room, joiner joins as black */
export async function acceptChallenge(
  id: string,
  joinerName: string,
  joinerRating: number,
): Promise<{ challenge: Challenge; room: MpRoom; hostPlayerId: string; joinerPlayerId: string }> {
  const s = await read();
  const ch = s.items[id];
  if (!ch) throw new Error("Challenge not found");
  if (ch.status === "expired" || Date.now() > ch.expiresAt) {
    ch.status = "expired";
    s.items[id] = ch;
    await write(s);
    throw new Error("Challenge expired");
  }
  if (ch.status === "accepted" && ch.roomCode) {
    // already accepted — try join if seat open
    const joined = await joinRoom(ch.roomCode, joinerName, joinerRating);
    return {
      challenge: ch,
      room: joined.room,
      hostPlayerId: joined.room.white?.id || "",
      joinerPlayerId: joined.playerId,
    };
  }

  const created = await createRoom({
    name: ch.fromName,
    rating: ch.fromRating,
    timeControl: ch.timeControl,
    rated: ch.rated,
    public: true,
  });
  const joined = await joinRoom(created.room.code, joinerName, joinerRating);
  ch.status = "accepted";
  ch.roomId = joined.room.id;
  ch.roomCode = joined.room.code;
  ch.hostPlayerId = created.playerId;
  ch.joinerPlayerId = joined.playerId;
  s.items[id] = ch;
  await write(s);
  return {
    challenge: ch,
    room: joined.room,
    hostPlayerId: created.playerId,
    joinerPlayerId: joined.playerId,
  };
}
