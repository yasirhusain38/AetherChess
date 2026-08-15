/**
 * Twin Bot ladder — private roster of cloned opponents + W/L tracking.
 */

import { lsGet, lsSet } from "@/lib/storage/scope";

export interface TwinRecord {
  id: string;
  name: string;
  repertoire: string[];
  rating: number;
  wins: number;
  losses: number;
  draws: number;
  lastPlayed: number;
  createdAt: number;
}

const KEY = "aether.twinLadder.v1";

export function listTwins(): TwinRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = lsGet(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as TwinRecord[];
  } catch {
    return [];
  }
}

function save(list: TwinRecord[]) {
  if (typeof window === "undefined") return;
  lsSet(KEY, JSON.stringify(list.slice(0, 40)));
}

export function upsertTwin(opts: {
  name: string;
  repertoire?: string[];
  rating?: number;
}): TwinRecord {
  const list = listTwins();
  const name = opts.name.trim() || "Twin";
  const existing = list.find((t) => t.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    if (opts.repertoire?.length) existing.repertoire = opts.repertoire.slice(0, 16);
    if (opts.rating) existing.rating = opts.rating;
    save(list);
    return existing;
  }
  const rec: TwinRecord = {
    id: `tw_${Date.now().toString(36)}`,
    name,
    repertoire: opts.repertoire?.slice(0, 16) || [],
    rating: opts.rating ?? 1500,
    wins: 0,
    losses: 0,
    draws: 0,
    lastPlayed: 0,
    createdAt: Date.now(),
  };
  list.unshift(rec);
  save(list);
  return rec;
}

export function recordTwinResult(name: string, result: "win" | "loss" | "draw") {
  const list = listTwins();
  const rec = list.find((t) => t.name.toLowerCase() === name.toLowerCase());
  if (!rec) return;
  if (result === "win") rec.wins += 1;
  else if (result === "loss") rec.losses += 1;
  else rec.draws += 1;
  rec.lastPlayed = Date.now();
  save(list);
}

export function removeTwin(id: string) {
  save(listTwins().filter((t) => t.id !== id));
}

export function twinPlayHref(t: TwinRecord) {
  const rep = encodeURIComponent(t.repertoire.join("|"));
  return `/play?twin=${encodeURIComponent(t.name)}&rep=${rep}`;
}

export function twinScore(t: TwinRecord) {
  return t.wins * 2 + t.draws;
}
