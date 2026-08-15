/**
 * Identity-owned local vault.
 *
 * Guest data stays on the historic unprefixed keys (backward compatible).
 * After sign-in, chess data lives under `key::<userId>` on this device.
 * First login copies guest keys into an empty user vault (claim, not overwrite).
 *
 * This is not a cloud database. Signing in on a new device does not restore
 * games until Postgres exists. Export exists so users can take their PGN with them.
 */

export const ANON_OWNER = "anon";
export const OWNER_KEY = "aether.owner.v1";

/** Every key that belongs to a chess identity — migrated, exported, wiped. */
export const OWNED_KEYS = [
  "aether.games.v1",
  "aether.studies.v1",
  "aether.settings.v1",
  "aether.stats.v1",
  "aether.engagement.v2",
  "aether.ratings.v1",
  "aether.gameMeta.v1",
  "aether.personalPuzzles.v1",
  "aether.puzzleRating.v1",
  "aether.repertoire.v1",
  "aether.puzzle.sr.v1",
  "aether.retryQueue.v1",
  "aether.twinLadder.v1",
  "aether.mp.playerId",
  "aether.mp.roomId",
  "aether.notifPrefs.v1",
  "aether.endgame.mastery",
  "aether.courses.done",
  "aether.publicSlug",
  "aether.friendCode",
  "aether.friends.codes.v1",
  "aether.analytics.v1",
  "aether.puzzleStreakBest",
  "aether.arena.joined",
  "aether.academy.classes.v1",
  "aether.blocks.v1",
  "aether.coach.students.v1",
  "aether.clubs.joined.v1",
] as const;

export type OwnedKey = (typeof OWNED_KEYS)[number];

export function sanitizeOwner(id: string | null | undefined): string {
  if (!id) return ANON_OWNER;
  const s = String(id).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
  return s || ANON_OWNER;
}

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getOwner(): string {
  const ls = storage();
  if (!ls) return ANON_OWNER;
  try {
    return sanitizeOwner(ls.getItem(OWNER_KEY) || ANON_OWNER);
  } catch {
    return ANON_OWNER;
  }
}

export function keyFor(base: string, owner = getOwner()): string {
  const o = sanitizeOwner(owner);
  return o === ANON_OWNER ? base : `${base}::${o}`;
}

export function lsGet(base: string): string | null {
  const ls = storage();
  if (!ls) return null;
  try {
    return ls.getItem(keyFor(base));
  } catch {
    return null;
  }
}

export function lsSet(base: string, value: string): void {
  const ls = storage();
  if (!ls) return;
  ls.setItem(keyFor(base), value);
}

export function lsRemove(base: string): void {
  const ls = storage();
  if (!ls) return;
  ls.removeItem(keyFor(base));
}

export interface BindResult {
  prev: string;
  next: string;
  migrated: number;
}

/**
 * Point the vault at a signed-in user (or guest).
 * First login on a device claims empty-destination guest keys.
 * Switching users only changes the pointer — each vault stays intact.
 */
export function bindOwner(userId: string | null | undefined): BindResult {
  const ls = storage();
  const next = sanitizeOwner(userId);
  const prev = getOwner();
  if (!ls) return { prev, next, migrated: 0 };
  if (next === prev) return { prev, next, migrated: 0 };

  let migrated = 0;
  if (next !== ANON_OWNER && prev === ANON_OWNER) {
    const destGames = ls.getItem(keyFor("aether.games.v1", next));
    if (destGames == null) {
      for (const base of OWNED_KEYS) {
        const src = ls.getItem(base);
        if (src == null) continue;
        const dest = keyFor(base, next);
        if (ls.getItem(dest) == null) {
          ls.setItem(dest, src);
          migrated += 1;
        }
      }
    }
  }

  ls.setItem(OWNER_KEY, next);
  return { prev, next, migrated };
}

export interface VaultExport {
  app: "aether-chess";
  version: 1;
  exportedAt: string;
  ownerKind: "guest" | "signed-in";
  data: Record<string, unknown>;
}

export function exportOwnedVault(): VaultExport {
  const owner = getOwner();
  const data: Record<string, unknown> = {};
  for (const base of OWNED_KEYS) {
    const raw = lsGet(base);
    if (raw == null) continue;
    try {
      data[base] = JSON.parse(raw);
    } catch {
      data[base] = raw;
    }
  }
  return {
    app: "aether-chess",
    version: 1,
    exportedAt: new Date().toISOString(),
    ownerKind: owner === ANON_OWNER ? "guest" : "signed-in",
    data,
  };
}

export function importOwnedVault(payload: unknown): { ok: boolean; keys: number; error?: string } {
  if (!payload || typeof payload !== "object") {
    return { ok: false, keys: 0, error: "Invalid file" };
  }
  const p = payload as { app?: string; data?: Record<string, unknown> };
  if (p.app !== "aether-chess" || !p.data || typeof p.data !== "object") {
    return { ok: false, keys: 0, error: "Not an Aether vault file" };
  }
  const allowed = new Set<string>(OWNED_KEYS);
  let keys = 0;
  for (const [base, val] of Object.entries(p.data)) {
    if (!allowed.has(base)) continue;
    lsSet(base, typeof val === "string" ? val : JSON.stringify(val));
    keys += 1;
  }
  return { ok: true, keys };
}

/** Delete this identity's vault on this device. Other signed-in vaults are left alone. */
export function wipeOwnedVault(): number {
  const ls = storage();
  if (!ls) return 0;
  const owner = getOwner();
  let n = 0;
  for (const base of OWNED_KEYS) {
    const k = keyFor(base, owner);
    if (ls.getItem(k) != null) {
      ls.removeItem(k);
      n += 1;
    }
    if (owner === ANON_OWNER && ls.getItem(base) != null) {
      ls.removeItem(base);
      n += 1;
    }
  }
  return n;
}
