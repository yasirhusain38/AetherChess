import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";

export interface PublicGame {
  id: string;
  white: string;
  black: string;
  result: string;
  pgn: string;
  timeControl?: string;
  createdAt: number;
  ownerSlug: string;
}

export interface PublicProfile {
  slug: string;
  name: string;
  bio: string;
  ratings: Record<string, number>;
  games: number;
  updatedAt: number;
}

const DIR = path.join(process.cwd(), ".data");
const PROFILES = path.join(DIR, "public-profiles.json");
const GAMES = path.join(DIR, "public-games.json");

function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 32) || "player"
  );
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, data: unknown) {
  await fs.mkdir(DIR, { recursive: true });
  await fs.writeFile(file, JSON.stringify(data), "utf8");
}

export async function publishProfile(input: {
  name: string;
  bio?: string;
  ratings?: Record<string, number>;
  games?: Omit<PublicGame, "id" | "ownerSlug">[];
}): Promise<{ profile: PublicProfile; published: PublicGame[] }> {
  const slug = slugify(input.name);
  const profiles = await readJson<Record<string, PublicProfile>>(PROFILES, {});
  const gamesBag = await readJson<Record<string, PublicGame>>(GAMES, {});

  const incoming = (input.games || []).slice(0, 20);
  const published: PublicGame[] = [];
  for (const g of incoming) {
    const id = randomBytes(4).toString("hex");
    const row: PublicGame = {
      id,
      white: g.white.slice(0, 32),
      black: g.black.slice(0, 32),
      result: g.result || "*",
      pgn: g.pgn.slice(0, 12000),
      timeControl: g.timeControl,
      createdAt: g.createdAt || Date.now(),
      ownerSlug: slug,
    };
    gamesBag[id] = row;
    published.push(row);
  }

  // keep last 400 public games
  const trimmed = Object.values(gamesBag)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 400);
  const nextGames: Record<string, PublicGame> = {};
  for (const g of trimmed) nextGames[g.id] = g;

  const owned = trimmed.filter((g) => g.ownerSlug === slug).length;
  profiles[slug] = {
    slug,
    name: input.name.slice(0, 32),
    bio: (input.bio || "").slice(0, 200),
    ratings: input.ratings || {},
    games: owned,
    updatedAt: Date.now(),
  };

  await writeJson(PROFILES, profiles);
  await writeJson(GAMES, nextGames);
  return { profile: profiles[slug], published };
}

export async function getPublicProfile(slug: string) {
  const profiles = await readJson<Record<string, PublicProfile>>(PROFILES, {});
  return profiles[slug.toLowerCase()] ?? null;
}

export async function listPublicGamesFor(slug: string) {
  const games = await readJson<Record<string, PublicGame>>(GAMES, {});
  return Object.values(games)
    .filter((g) => g.ownerSlug === slug.toLowerCase())
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 40);
}

export async function getPublicGame(id: string) {
  const games = await readJson<Record<string, PublicGame>>(GAMES, {});
  return games[id] ?? null;
}

export async function listPublicSlugs() {
  const profiles = await readJson<Record<string, PublicProfile>>(PROFILES, {});
  return Object.keys(profiles);
}
