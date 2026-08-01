import { promises as fs } from "fs";
import path from "path";
import { Chess } from "chess.js";
import { randomBytes } from "crypto";

export type RoomStatus = "waiting" | "playing" | "ended";

export interface MpPlayer {
  id: string;
  name: string;
  color: "w" | "b" | null;
  rating: number;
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
}

const DATA = path.join(process.cwd(), ".data");
const FILE = path.join(DATA, "mp-rooms.json");

type Store = { rooms: Record<string, MpRoom> };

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
  // prune rooms older than 6h
  const now = Date.now();
  for (const id of Object.keys(store.rooms)) {
    if (now - store.rooms[id].updatedAt > 6 * 3600_000) delete store.rooms[id];
  }
  await fs.writeFile(FILE, JSON.stringify(store), "utf8");
}

function code6() {
  return randomBytes(3).toString("hex").toUpperCase();
}

function playerId() {
  return randomBytes(8).toString("hex");
}

function applyClock(room: MpRoom): MpRoom {
  if (room.status !== "playing") return room;
  const now = Date.now();
  const dt = now - room.lastTick;
  if (dt <= 0) return room;
  if (room.turn === "w") {
    room.whiteMs = Math.max(0, room.whiteMs - dt);
    if (room.whiteMs <= 0) {
      room.status = "ended";
      room.result = "0-1";
      room.reason = "White flagged";
    }
  } else {
    room.blackMs = Math.max(0, room.blackMs - dt);
    if (room.blackMs <= 0) {
      room.status = "ended";
      room.result = "1-0";
      room.reason = "Black flagged";
    }
  }
  room.lastTick = now;
  return room;
}

export async function createRoom(opts: {
  name: string;
  rating?: number;
  timeControl?: string;
  baseMs?: number;
}) {
  const store = await read();
  const id = randomBytes(8).toString("hex");
  const code = code6();
  const baseMs = opts.baseMs ?? 300_000;
  const host: MpPlayer = {
    id: playerId(),
    name: opts.name || "Host",
    color: "w",
    rating: opts.rating ?? 1200,
  };
  const room: MpRoom = {
    id,
    code,
    status: "waiting",
    fen: new Chess().fen(),
    pgnMoves: [],
    white: host,
    black: null,
    turn: "w",
    result: "*",
    reason: "",
    timeControl: opts.timeControl ?? "5+0",
    whiteMs: baseMs,
    blackMs: baseMs,
    lastTick: Date.now(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    rated: true,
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
  };
  if (!room.white) room.white = guest;
  else room.black = guest;

  if (room.white && room.black) {
    room.status = "playing";
    room.lastTick = Date.now();
  }
  room.updatedAt = Date.now();
  store.rooms[room.id] = room;
  await write(store);
  return { room, playerId: guest.id };
}

export async function getRoom(idOrCode: string) {
  const store = await read();
  let room =
    store.rooms[idOrCode] ||
    Object.values(store.rooms).find(
      (r) => r.code.toUpperCase() === idOrCode.toUpperCase(),
    );
  if (!room) return null;
  room = applyClock({ ...room });
  room.updatedAt = Date.now();
  store.rooms[room.id] = room;
  await write(store);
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

  // increment
  const inc = room.timeControl.includes("+")
    ? Number(room.timeControl.split("+")[1] || 0) * 1000
    : 0;
  if (color === "w") room.whiteMs += inc;
  else room.blackMs += inc;

  room.fen = chess.fen();
  room.pgnMoves = [...room.pgnMoves, moved.san];
  room.turn = chess.turn();
  room.lastTick = Date.now();
  room.updatedAt = Date.now();

  if (chess.isCheckmate()) {
    room.status = "ended";
    room.result = color === "w" ? "1-0" : "0-1";
    room.reason = "Checkmate";
  } else if (chess.isDraw()) {
    room.status = "ended";
    room.result = "1/2-1/2";
    room.reason = chess.isStalemate()
      ? "Stalemate"
      : chess.isThreefoldRepetition()
        ? "Repetition"
        : "Draw";
  }

  store.rooms[room.id] = room;
  await write(store);
  return room;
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
  room.reason = "Resignation";
  room.updatedAt = Date.now();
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
    .slice(0, 20)
    .map((r) => ({
      id: r.id,
      code: r.code,
      host: r.white?.name || r.black?.name || "Host",
      timeControl: r.timeControl,
      rating: r.white?.rating || r.black?.rating || 1200,
    }));
}
