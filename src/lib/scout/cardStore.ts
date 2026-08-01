import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";

export interface ScoutCardSnapshot {
  id: string;
  username: string;
  source: string;
  createdAt: number;
  ratings: { bullet?: number; blitz?: number; rapid?: number; classical?: number };
  oracleScore: number;
  prepScore: number;
  stalkerScore: number;
  winRate: number;
  gamesAnalyzed: number;
  headline: string;
  openings: { name: string; as: string; score: number; games: number }[];
  tips: string[];
  weaknesses: { title: string; severity: string }[];
  shareText: string;
}

const DATA = path.join(process.cwd(), ".data");
const FILE = path.join(DATA, "scout-cards.json");

type Store = { cards: Record<string, ScoutCardSnapshot> };

async function ensure() {
  await fs.mkdir(DATA, { recursive: true });
  try {
    await fs.access(FILE);
  } catch {
    await fs.writeFile(FILE, JSON.stringify({ cards: {} }), "utf8");
  }
}

async function read(): Promise<Store> {
  await ensure();
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Store;
  } catch {
    return { cards: {} };
  }
}

async function write(s: Store) {
  await ensure();
  await fs.writeFile(FILE, JSON.stringify(s), "utf8");
}

export async function saveCard(
  card: Omit<ScoutCardSnapshot, "id" | "createdAt" | "shareText">,
) {
  const store = await read();
  const id = randomBytes(6).toString("hex");
  const snap: ScoutCardSnapshot = {
    ...card,
    id,
    createdAt: Date.now(),
    shareText: "",
  };
  snap.shareText = `Aether Oracle on ${snap.username}: Prep ${snap.prepScore} · Oracle ${snap.oracleScore} · ${snap.winRate}% wins over ${snap.gamesAnalyzed} games. ${snap.headline}`;
  store.cards[id] = snap;
  // keep last 500
  const ids = Object.values(store.cards)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(500)
    .map((c) => c.id);
  for (const old of ids) delete store.cards[old];
  await write(store);
  return snap;
}

export async function getCard(id: string) {
  const store = await read();
  return store.cards[id] ?? null;
}
