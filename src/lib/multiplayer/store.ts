import { promises as fs } from "fs";
import path from "path";
import { Chess } from "chess.js";
import { randomBytes } from "crypto";
import { applyGlicko2, type GlickoPlayer } from "@/lib/chess/glicko2";
import { startFenForVariant, type GameVariant } from "@/lib/chess/variants";

export type RoomStatus = "waiting" | "playing" | "ended";
export type MpVariant = Extract<
  GameVariant,
  "standard" | "chess960" | "crazyhouse" | "kingofthehill"
>;

export function isDailyTc(tc: string) {
  return tc === "daily" || tc.endsWith("d") || tc === "1d" || tc === "3d";
}

export interface MpPlayer {
  id: string;
  name: string;
  color: "w" | "b" | null;
  rating: number;
  rd?: number;
}

export interface Spectator {
  id: string;
  name: string;
  joinedAt: number;
  lastSeen: number;
}

export interface MpRoom {
  id: string;
  code: string;
  status: RoomStatus;
  fen: string;
  pgnMoves: string[];
  white: MpPlayer | null;
  black: MpPlayer | null;
  turn: "w" | "b";
  result: string;
  reason: string;
  timeControl: string;
  whiteMs: number;
  blackMs: number;
  lastTick: number;
  createdAt: number;
  updatedAt: number;
  rated: boolean;
  public: boolean;
  variant: MpVariant;
  spectators: Spectator[];
  /** Monotonic revision for cheap client polling */
  rev: number;
}

const DATA = path.join(process.cwd(), ".data");
const FILE = path.join(DATA, "mp-rooms.json");
const QUEUE_FILE = path.join(DATA, "mp-queue.json");

type Store = { rooms: Record<string, MpRoom> };
type QueueItem = {
  id: string;
  name: string;
  rating: number;
  timeControl: string;
  rated: boolean;
  joinedAt: number;
};
type QueueStore = { queue: QueueItem[] };

async function ensure() {
  await fs.mkdir(DATA, { recursive: true });
  try {
    await fs.access(FILE);
  } catch {
    await fs.writeFile(FILE, JSON.stringify({ rooms: {} }), "utf8");
  }
}

async function read(): Promise<Store> {
  await ensure();
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Store;
  } catch {
    return { rooms: {} };
  }
}

async function write(store: Store) {
  await ensure();
  const now = Date.now();
  for (const id of Object.keys(store.rooms)) {
    const r = store.rooms[id];
    if (now - r.updatedAt > 6 * 3600_000) delete store.rooms[id];
    // prune idle spectators (>2 min)
    if (r.spectators?.length) {
      r.spectators = r.spectators.filter((s) => now - s.lastSeen < 120_000);
    }
  }
  await fs.writeFile(FILE, JSON.stringify(store), "utf8");
}

async function readQueue(): Promise<QueueStore> {
  await ensure();
  try {
    return JSON.parse(await fs.readFile(QUEUE_FILE, "utf8")) as QueueStore;
  } catch {
    return { queue: [] };
  }
}

async function writeQueue(q: QueueStore) {
  await ensure();
  const now = Date.now();
  q.queue = q.queue.filter((x) => now - x.joinedAt < 10 * 60_000);
  await fs.writeFile(QUEUE_FILE, JSON.stringify(q), "utf8");
}

function code6() {
  return randomBytes(3).toString("hex").toUpperCase();
}

function playerId() {
  return randomBytes(8).toString("hex");
}

function parseBaseMs(tc: string, fallback = 300_000) {
  // "3+2" | "1+0" | "10+0" | "15+10" | "30+0" | "1d" | "unlimited"
  if (tc === "unlimited" || tc === "∞" || tc === "inf") return 24 * 3600_000;
  if (tc.endsWith("d") || tc === "daily") return 24 * 3600_000;
  const [base] = tc.split("+");
  const mins = Number(base);
  if (!Number.isFinite(mins)) return fallback;
  return Math.round(mins * 60_000);
}

function parseIncMs(tc: string) {
  if (tc === "unlimited") return 0;
  if (!tc.includes("+")) return 0;
  return Number(tc.split("+")[1] || 0) * 1000;
}

function applyClock(room: MpRoom): MpRoom {
  if (room.status !== "playing") return room;
  // Unlimited / correspondence: no live flag
  if (room.timeControl === "unlimited" || isDailyTc(room.timeControl)) {
    room.lastTick = Date.now();
    return room;
  }
  const now = Date.now();
  const dt = now - room.lastTick;
  if (dt <= 0) return room;
  if (room.turn === "w") {
    room.whiteMs = Math.max(0, room.whiteMs - dt);
    if (room.whiteMs <= 0) {
      room.status = "ended";
      room.result = "0-1";
      room.reason = "Black wins on time — White's clock ran out.";
    }
  } else {
    room.blackMs = Math.max(0, room.blackMs - dt);
    if (room.blackMs <= 0) {
      room.status = "ended";
      room.result = "1-0";
      room.reason = "White wins on time — Black's clock ran out.";
    }
  }
  room.lastTick = now;
  return room;
}

function bump(room: MpRoom) {
  room.rev = (room.rev || 0) + 1;
  room.updatedAt = Date.now();
}

export async function createRoom(opts: {
  name: string;
  rating?: number;
  timeControl?: string;
  baseMs?: number;
  rated?: boolean;
  public?: boolean;
  variant?: MpVariant;
}) {
  const store = await read();
  const id = randomBytes(8).toString("hex");
  const code = code6();
  const tc = opts.timeControl ?? "5+0";
  const baseMs = opts.baseMs ?? parseBaseMs(tc);
  const host: MpPlayer = {
    id: playerId(),
    name: opts.name || "Host",
    color: "w",
    rating: opts.rating ?? 1200,
    rd: 80,
  };
  const variant = opts.variant ?? "standard";
  let startFen = new Chess().fen();
  try {
    startFen = startFenForVariant(variant);
  } catch {
    /* standard */
  }
  const room: MpRoom = {
    id,
    code,
    status: "waiting",
    fen: startFen,
    pgnMoves: [],
    white: host,
    black: null,
    turn: "w",
    result: "*",
    reason: "",
    timeControl: tc,
    whiteMs: baseMs,
    blackMs: baseMs,
    lastTick: Date.now(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    rated: opts.rated ?? true,
    public: opts.public ?? true,
    variant,
    spectators: [],
    rev: 1,
  };
  store.rooms[id] = room;
  await write(store);
  return { room, playerId: host.id };
}

export async function joinRoom(code: string, name: string, rating = 1200) {
  const store = await read();
  const room = Object.values(store.rooms).find(
    (r) => r.code.toUpperCase() === code.toUpperCase(),
  );
  if (!room) throw new Error("Room not found");
  applyClock(room);
  if (room.status === "ended") throw new Error("Game already ended");
  if (room.black && room.white) throw new Error("Room full");

  const guest: MpPlayer = {
    id: playerId(),
    name: name || "Guest",
    color: room.white ? "b" : "w",
    rating,
    rd: 80,
  };
  if (!room.white) room.white = guest;
  else room.black = guest;

  if (room.white && room.black) {
    room.status = "playing";
    room.lastTick = Date.now();
  }
  bump(room);
  store.rooms[room.id] = room;
  await write(store);
  return { room, playerId: guest.id };
}

/** Join as spectator (not a player) */
export async function joinSpectator(roomId: string, name: string) {
  const store = await read();
  const room = store.rooms[roomId];
  if (!room) throw new Error("Room not found");
  const id = playerId();
  const now = Date.now();
  room.spectators = room.spectators || [];
  room.spectators.push({ id, name: name || "Spectator", joinedAt: now, lastSeen: now });
  bump(room);
  store.rooms[room.id] = room;
  await write(store);
  return { room, spectatorId: id };
}

export async function touchSpectator(roomId: string, spectatorId: string) {
  const store = await read();
  const room = store.rooms[roomId];
  if (!room) return null;
  const s = room.spectators?.find((x) => x.id === spectatorId);
  if (s) s.lastSeen = Date.now();
  // don't bump rev for heartbeat alone
  store.rooms[room.id] = room;
  await write(store);
  return room;
}

/** Read-only poll — only writes if clock advances or game ends on flag */
export async function getRoom(idOrCode: string, opts?: { writeClock?: boolean }) {
  const store = await read();
  let room =
    store.rooms[idOrCode] ||
    Object.values(store.rooms).find(
      (r) => r.code.toUpperCase() === idOrCode.toUpperCase(),
    );
  if (!room) return null;
  const before = room.status;
  const beforeMs = room.whiteMs + room.blackMs;
  room = applyClock({ ...room, spectators: room.spectators || [] });
  const clockChanged =
    room.status !== before || room.whiteMs + room.blackMs !== beforeMs;
  if (clockChanged || opts?.writeClock) {
    if (clockChanged) bump(room);
    store.rooms[room.id] = room;
    await write(store);
  }
  return room;
}

export async function makeMove(
  roomId: string,
  playerId: string,
  move: { from: string; to: string; promotion?: string },
) {
  const store = await read();
  let room = store.rooms[roomId];
  if (!room) throw new Error("Room not found");
  room = applyClock(room);
  if (room.status !== "playing") throw new Error("Game not active");

  const color =
    room.white?.id === playerId ? "w" : room.black?.id === playerId ? "b" : null;
  if (!color) throw new Error("Not a player in this room");
  if (room.turn !== color) throw new Error("Not your turn");

  const chess = new Chess(room.fen);
  let moved;
  try {
    moved = chess.move({
      from: move.from,
      to: move.to,
      promotion: (move.promotion as "q" | "r" | "b" | "n") || "q",
    });
  } catch {
    throw new Error("Illegal move");
  }
  if (!moved) throw new Error("Illegal move");

  const inc = parseIncMs(room.timeControl);
  if (color === "w") room.whiteMs += inc;
  else room.blackMs += inc;

  room.fen = chess.fen();
  room.pgnMoves = [...room.pgnMoves, moved.san];
  room.turn = chess.turn();
  room.lastTick = Date.now();

  if (chess.isCheckmate()) {
    room.status = "ended";
    room.result = color === "w" ? "1-0" : "0-1";
    room.reason =
      color === "w"
        ? "Checkmate! White wins."
        : "Checkmate! Black wins.";
    applyRated(room);
  } else if (chess.isDraw()) {
    room.status = "ended";
    room.result = "1/2-1/2";
    room.reason = chess.isStalemate()
      ? "Draw by stalemate."
      : chess.isThreefoldRepetition()
        ? "Draw by threefold repetition."
        : chess.isInsufficientMaterial()
          ? "Draw — insufficient material."
          : chess.isDrawByFiftyMoves()
            ? "Draw by fifty-move rule."
            : "Draw.";
    applyRated(room);
  }

  bump(room);
  store.rooms[room.id] = room;
  await write(store);
  return room;
}

function applyRated(room: MpRoom) {
  if (!room.rated || !room.white || !room.black) return;
  if (room.result === "*") return;
  const w: GlickoPlayer = {
    rating: room.white.rating,
    rd: room.white.rd ?? 80,
    vol: 0.06,
  };
  const b: GlickoPlayer = {
    rating: room.black.rating,
    rd: room.black.rd ?? 80,
    vol: 0.06,
  };
  let scoreW: 0 | 0.5 | 1 = 0.5;
  if (room.result === "1-0") scoreW = 1;
  else if (room.result === "0-1") scoreW = 0;
  const next = applyGlicko2(w, b, scoreW);
  room.white.rating = next.a.rating;
  room.white.rd = next.a.rd;
  room.black.rating = next.b.rating;
  room.black.rd = next.b.rd;
}

export async function resignRoom(roomId: string, playerId: string) {
  const store = await read();
  const room = store.rooms[roomId];
  if (!room) throw new Error("Room not found");
  if (room.status === "ended") return room;
  const color =
    room.white?.id === playerId ? "w" : room.black?.id === playerId ? "b" : null;
  if (!color) throw new Error("Not a player");
  room.status = "ended";
  room.result = color === "w" ? "0-1" : "1-0";
  room.reason =
    color === "w"
      ? "Black wins — White resigned."
      : "White wins — Black resigned.";
  applyRated(room);
  bump(room);
  store.rooms[room.id] = room;
  await write(store);
  return room;
}

export async function listOpenRooms() {
  const store = await read();
  const now = Date.now();
  return Object.values(store.rooms)
    .filter((r) => r.status === "waiting" && now - r.updatedAt < 30 * 60_000)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 30)
    .map((r) => ({
      id: r.id,
      code: r.code,
      host: r.white?.name || r.black?.name || "Host",
      timeControl: r.timeControl,
      rating: r.white?.rating || r.black?.rating || 1200,
      rated: r.rated,
      public: r.public !== false,
      variant: r.variant || "standard",
    }));
}

/** Correspondence / daily games for a player (multi-game inbox). */
export async function listCorrespondence(playerId: string) {
  const store = await read();
  return Object.values(store.rooms)
    .filter((r) => {
      const mine = r.white?.id === playerId || r.black?.id === playerId;
      if (!mine) return false;
      if (r.status === "ended") return false;
      return isDailyTc(r.timeControl);
    })
    .sort((a, b) => {
      const aTurn =
        (a.turn === "w" && a.white?.id === playerId) ||
        (a.turn === "b" && a.black?.id === playerId)
          ? 0
          : 1;
      const bTurn =
        (b.turn === "w" && b.white?.id === playerId) ||
        (b.turn === "b" && b.black?.id === playerId)
          ? 0
          : 1;
      return aTurn - bTurn || b.updatedAt - a.updatedAt;
    })
    .map((r) => ({
      id: r.id,
      code: r.code,
      status: r.status,
      timeControl: r.timeControl,
      variant: r.variant || "standard",
      white: r.white?.name || "White",
      black: r.black?.name || "Waiting…",
      turn: r.turn,
      yourTurn:
        r.status === "playing" &&
        ((r.turn === "w" && r.white?.id === playerId) ||
          (r.turn === "b" && r.black?.id === playerId)),
      fen: r.fen,
      ply: r.pgnMoves.length,
    }));
}

/** Currently playing public games for spectator lobby */
export async function listLiveGames() {
  const store = await read();
  const now = Date.now();
  return Object.values(store.rooms)
    .filter(
      (r) =>
        r.status === "playing" &&
        r.public !== false &&
        now - r.updatedAt < 2 * 3600_000,
    )
    .sort((a, b) => (b.spectators?.length || 0) - (a.spectators?.length || 0) || b.updatedAt - a.updatedAt)
    .slice(0, 40)
    .map((r) => ({
      id: r.id,
      code: r.code,
      white: r.white?.name || "White",
      black: r.black?.name || "Black",
      whiteRating: r.white?.rating ?? 1200,
      blackRating: r.black?.rating ?? 1200,
      timeControl: r.timeControl,
      fen: r.fen,
      moveCount: r.pgnMoves.length,
      spectators: r.spectators?.length || 0,
      rated: r.rated,
      lastSan: r.pgnMoves[r.pgnMoves.length - 1] || null,
      rev: r.rev || 0,
    }));
}

/** Simple matchmaking queue */
export async function enqueueMatch(opts: {
  name: string;
  rating: number;
  timeControl: string;
  rated?: boolean;
}) {
  const q = await readQueue();
  // try match existing
  const idx = q.queue.findIndex(
    (x) =>
      x.timeControl === opts.timeControl &&
      (x.rated ?? true) === (opts.rated ?? true) &&
      Math.abs(x.rating - opts.rating) <= 300,
  );
  if (idx >= 0) {
    const opp = q.queue.splice(idx, 1)[0];
    await writeQueue(q);
    // create room with both players
    const store = await read();
    const id = randomBytes(8).toString("hex");
    const code = code6();
    const tc = opts.timeControl;
    const baseMs = parseBaseMs(tc);
    const white: MpPlayer = {
      id: opp.id,
      name: opp.name,
      color: "w",
      rating: opp.rating,
      rd: 80,
    };
    const black: MpPlayer = {
      id: playerId(),
      name: opts.name,
      color: "b",
      rating: opts.rating,
      rd: 80,
    };
    const room: MpRoom = {
      id,
      code,
      status: "playing",
      fen: new Chess().fen(),
      pgnMoves: [],
      white,
      black,
      turn: "w",
      result: "*",
      reason: "",
      timeControl: tc,
      whiteMs: baseMs,
      blackMs: baseMs,
      lastTick: Date.now(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      rated: opts.rated ?? true,
      public: true,
      variant: "standard",
      spectators: [],
      rev: 1,
    };
    store.rooms[id] = room;
    await write(store);
    return {
      matched: true as const,
      room,
      playerId: black.id,
      opponentPlayerId: white.id,
    };
  }

  const item: QueueItem = {
    id: playerId(),
    name: opts.name,
    rating: opts.rating,
    timeControl: opts.timeControl,
    rated: opts.rated ?? true,
    joinedAt: Date.now(),
  };
  q.queue.push(item);
  await writeQueue(q);
  return { matched: false as const, queueId: item.id };
}

export async function pollQueue(queueId: string) {
  // check if this queue id became a white player in a room
  const store = await read();
  const room = Object.values(store.rooms).find(
    (r) => r.white?.id === queueId || r.black?.id === queueId,
  );
  if (room) {
    const playerId =
      room.white?.id === queueId ? room.white.id : room.black!.id;
    return { matched: true as const, room, playerId };
  }
  const q = await readQueue();
  const still = q.queue.some((x) => x.id === queueId);
  return { matched: false as const, waiting: still };
}

export async function cancelQueue(queueId: string) {
  const q = await readQueue();
  q.queue = q.queue.filter((x) => x.id !== queueId);
  await writeQueue(q);
}
