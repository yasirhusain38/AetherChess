import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test, beforeEach } from "node:test";
import {
  ANON_OWNER,
  bindOwner,
  exportOwnedVault,
  getOwner,
  importOwnedVault,
  keyFor,
  lsGet,
  lsSet,
  sanitizeOwner,
  wipeOwnedVault,
} from "../src/lib/storage/scope.ts";
import { focusStage, journeyStages, type JourneyEvidence } from "../src/lib/journey/stages.ts";
import { rateLimit } from "../src/lib/security/rateLimit.ts";

class MemoryStorage {
  private m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  clear() {
    this.m.clear();
  }
  getItem(k: string) {
    return this.m.has(k) ? this.m.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.m.set(String(k), String(v));
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null;
  }
}

function installStorage() {
  const ls = new MemoryStorage();
  const w = {
    localStorage: ls,
    dispatchEvent() {
      return true;
    },
    addEventListener() {},
    removeEventListener() {},
    setTimeout,
  };
  (globalThis as unknown as { window: typeof w }).window = w;
  (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = ls;
  return ls;
}

beforeEach(() => {
  installStorage();
});

const emptyEvidence = (over: Partial<JourneyEvidence> = {}): JourneyEvidence => ({
  games: 0,
  accuracy: 0,
  weaknesses: 0,
  retryOpen: 0,
  twinSessions: 0,
  scouts: 0,
  coursesDone: 0,
  openingsTracked: 0,
  signedIn: false,
  xp: 0,
  ...over,
});

test("guest keys stay unprefixed; signed-in keys are namespaced", () => {
  assert.equal(keyFor("aether.games.v1", ANON_OWNER), "aether.games.v1");
  assert.equal(keyFor("aether.games.v1", "user_abc"), "aether.games.v1::user_abc");
  assert.equal(sanitizeOwner("user@evil/../x"), "userevilx");
});

test("first login claims guest games when the user vault is empty", () => {
  lsSet("aether.games.v1", JSON.stringify([{ id: "g1", pgn: "1. e4" }]));
  const r = bindOwner("userA");
  assert.equal(r.next, "userA");
  assert.ok(r.migrated >= 1);
  assert.equal(getOwner(), "userA");
  const raw = lsGet("aether.games.v1");
  assert.ok(raw && raw.includes("g1"));
});

test("first login does not overwrite an existing user vault", () => {
  const ls = installStorage();
  ls.setItem("aether.games.v1", JSON.stringify([{ id: "guest" }]));
  ls.setItem("aether.games.v1::userA", JSON.stringify([{ id: "owned" }]));
  bindOwner("userA");
  const parsed = JSON.parse(lsGet("aether.games.v1") || "[]") as { id: string }[];
  assert.equal(parsed[0]?.id, "owned");
});

test("switching users only changes the pointer", () => {
  bindOwner("userA");
  lsSet("aether.games.v1", JSON.stringify([{ id: "a" }]));
  bindOwner("userB");
  lsSet("aether.games.v1", JSON.stringify([{ id: "b" }]));
  bindOwner("userA");
  const parsed = JSON.parse(lsGet("aether.games.v1") || "[]") as { id: string }[];
  assert.equal(parsed[0]?.id, "a");
});

test("export / import / wipe stay on the current vault", () => {
  bindOwner("userA");
  lsSet("aether.games.v1", JSON.stringify([{ id: "keep" }]));
  const bag = exportOwnedVault();
  assert.equal(bag.app, "aether-chess");
  assert.equal(bag.ownerKind, "signed-in");
  wipeOwnedVault();
  assert.equal(lsGet("aether.games.v1"), null);
  const back = importOwnedVault(bag);
  assert.equal(back.ok, true);
  assert.ok(back.keys >= 1);
  assert.ok((lsGet("aether.games.v1") || "").includes("keep"));
});

test("onboarding source does not gift XP or a streak", () => {
  const src = readFileSync(new URL("../src/lib/engagement.ts", import.meta.url), "utf8");
  assert.match(src, /xp:\s*0/);
  assert.match(src, /streak:\s*0/);
  assert.match(src, /visitDays:\s*\[\]/);
  assert.equal(src.includes("addXp(50"), false);
  assert.equal(src.includes("Welcome bonus"), false);
  assert.match(src, /s\.onboardingDone = true/);
});

test("journey stages stay empty until there are games", () => {
  const s = journeyStages(emptyEvidence());
  assert.equal(s.find((x) => x.id === "analyze")?.status, "needs_data");
  assert.equal(s.find((x) => x.id === "improve")?.status, "needs_data");
  assert.equal(s.find((x) => x.id === "master")?.status, "needs_data");
  assert.equal(s.find((x) => x.id === "socialize")?.href, "/signup");
  assert.equal(focusStage(s).id, "analyze");
});

test("rateLimit blocks after the window fills", () => {
  const key = `t-${Math.random()}`;
  const a = rateLimit(key, 2, 60_000);
  const b = rateLimit(key, 2, 60_000);
  const c = rateLimit(key, 2, 60_000);
  assert.equal(a.ok, true);
  assert.equal(b.ok, true);
  assert.equal(c.ok, false);
  assert.ok(c.retryAfterSec >= 1);
});

test("journey analyze/improve unlock from real evidence only", () => {
  const s = journeyStages(
    emptyEvidence({
      games: 8,
      accuracy: 71,
      weaknesses: 2,
      retryOpen: 4,
      openingsTracked: 3,
      signedIn: true,
    }),
  );
  assert.equal(s.find((x) => x.id === "analyze")?.status, "ready");
  assert.equal(s.find((x) => x.id === "improve")?.status, "ready");
  assert.equal(s.find((x) => x.id === "socialize")?.href, "/community");
  assert.equal(s.find((x) => x.id === "master")?.status, "active");
  const deep = journeyStages(
    emptyEvidence({ games: 24, openingsTracked: 3, accuracy: 80 }),
  );
  assert.equal(deep.find((x) => x.id === "master")?.status, "ready");
});
