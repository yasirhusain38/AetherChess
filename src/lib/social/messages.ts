import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";

export interface Message {
  id: string;
  thread: string;
  from: string;
  body: string;
  createdAt: number;
}

const FILE = path.join(process.cwd(), ".data", "messages.json");

async function read(): Promise<Record<string, Message[]>> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}

async function write(m: Record<string, Message[]>) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(m), "utf8");
}

export function threadId(a: string, b: string) {
  return [a.toLowerCase(), b.toLowerCase()].sort().join("|");
}

export async function listThread(id: string) {
  const all = await read();
  return (all[id] || []).slice(-80);
}

export async function sendMessage(input: { from: string; to: string; body: string }) {
  const from = input.from.trim().slice(0, 24);
  const to = input.to.trim().slice(0, 24);
  const body = input.body.trim().slice(0, 800);
  if (!from || !to || !body) throw new Error("from, to, and body required");
  if (from.toLowerCase() === to.toLowerCase()) throw new Error("Cannot message yourself");
  const id = threadId(from, to);
  const all = await read();
  const row: Message = {
    id: randomBytes(4).toString("hex"),
    thread: id,
    from,
    body,
    createdAt: Date.now(),
  };
  all[id] = [...(all[id] || []), row].slice(-80);
  await write(all);
  return row;
}
