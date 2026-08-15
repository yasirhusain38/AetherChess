import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";

export type FeedKind = "game" | "position" | "analysis" | "puzzle" | "achievement" | "study" | "note";

export interface FeedPost {
  id: string;
  kind: FeedKind;
  name: string;
  body: string;
  pgn?: string;
  likes: number;
  createdAt: number;
}

const FILE = path.join(process.cwd(), ".data", "feed.json");

async function read(): Promise<FeedPost[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as FeedPost[];
  } catch {
    return [];
  }
}

async function write(rows: FeedPost[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(rows.slice(0, 200)), "utf8");
}

export async function listFeed() {
  return (await read()).sort((a, b) => b.createdAt - a.createdAt).slice(0, 80);
}

export async function addPost(input: { kind: FeedKind; name: string; body: string; pgn?: string }) {
  const body = input.body.trim().slice(0, 800);
  if (!body) throw new Error("Post cannot be empty");
  const row: FeedPost = {
    id: randomBytes(4).toString("hex"),
    kind: input.kind,
    name: (input.name || "Anonymous").slice(0, 24),
    body,
    pgn: input.pgn?.slice(0, 4000),
    likes: 0,
    createdAt: Date.now(),
  };
  const all = await read();
  all.unshift(row);
  await write(all);
  return row;
}

export async function likePost(id: string) {
  const all = await read();
  const row = all.find((p) => p.id === id);
  if (!row) throw new Error("Not found");
  row.likes += 1;
  await write(all);
  return row;
}
