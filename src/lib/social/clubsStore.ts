import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";

export interface ClubRec {
  id: string;
  name: string;
  tag: string;
  description: string;
  visibility: "public" | "private";
  owner: string;
  members: { name: string; role: "owner" | "admin" | "mod" | "member" }[];
  announcement: string;
  createdAt: number;
}

const FILE = path.join(process.cwd(), ".data", "clubs.json");

async function read(): Promise<Record<string, ClubRec>> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}

async function write(m: Record<string, ClubRec>) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(m), "utf8");
}

export async function listClubs() {
  return Object.values(await read()).sort((a, b) => b.createdAt - a.createdAt);
}

export async function createClub(input: {
  name: string;
  tag?: string;
  description?: string;
  visibility?: "public" | "private";
  owner: string;
}) {
  const name = input.name.trim().slice(0, 40);
  if (name.length < 3) throw new Error("Name too short");
  const id = randomBytes(4).toString("hex");
  const all = await read();
  const rec: ClubRec = {
    id,
    name,
    tag: (input.tag || name.slice(0, 4)).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6) || "CLUB",
    description: (input.description || "").slice(0, 240),
    visibility: input.visibility || "public",
    owner: input.owner.slice(0, 24),
    members: [{ name: input.owner.slice(0, 24), role: "owner" }],
    announcement: "",
    createdAt: Date.now(),
  };
  all[id] = rec;
  await write(all);
  return rec;
}

export async function joinClub(id: string, name: string) {
  const all = await read();
  const c = all[id];
  if (!c) throw new Error("Club not found");
  if (c.visibility === "private") throw new Error("Private club — invite only in this build");
  if (!c.members.some((m) => m.name === name)) {
    c.members.push({ name: name.slice(0, 24), role: "member" });
  }
  await write(all);
  return c;
}

export async function announce(id: string, owner: string, text: string) {
  const all = await read();
  const c = all[id];
  if (!c) throw new Error("Club not found");
  if (c.owner !== owner) throw new Error("Only the owner can announce");
  c.announcement = text.slice(0, 400);
  await write(all);
  return c;
}
