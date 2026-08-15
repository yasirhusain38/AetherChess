import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";

export interface Comment {
  id: string;
  thread: string;
  name: string;
  body: string;
  createdAt: number;
}

const FILE = path.join(process.cwd(), ".data", "comments.json");

async function read(): Promise<Record<string, Comment[]>> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}

async function write(m: Record<string, Comment[]>) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(m), "utf8");
}

export async function listComments(thread: string): Promise<Comment[]> {
  const all = await read();
  return (all[thread] || []).sort((a, b) => a.createdAt - b.createdAt).slice(-80);
}

export async function addComment(input: {
  thread: string;
  name: string;
  body: string;
}): Promise<Comment> {
  const thread = input.thread.slice(0, 80);
  const name = input.name.trim().slice(0, 24) || "Anonymous";
  const body = input.body.trim().slice(0, 800);
  if (!body) throw new Error("Comment cannot be empty");
  if (!/^[a-zA-Z0-9:_-]{1,80}$/.test(thread)) {
    throw new Error("Invalid thread");
  }
  const all = await read();
  const row: Comment = {
    id: randomBytes(4).toString("hex"),
    thread,
    name,
    body,
    createdAt: Date.now(),
  };
  all[thread] = [...(all[thread] || []), row].slice(-80);
  await write(all);
  return row;
}
