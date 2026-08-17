import assert from "node:assert/strict";
import { test } from "node:test";
import { ecoSource, matchEco, nameAfterMove, resolveOpening } from "../src/lib/chess/ecoLookup.ts";

test("world ECO book has thousands of official names", () => {
  const { count, source } = ecoSource();
  assert.equal(source, "lichess-org/chess-openings");
  assert.ok(count > 3000, `expected a full ECO book, got ${count}`);
});

test("1.e4 is King's Pawn Game", () => {
  const r = resolveOpening(["e4"]);
  assert.equal(r.name, "King's Pawn Game");
  assert.equal(r.eco, "B00");
  assert.equal(r.white.name, "King's Pawn Game");
});

test("1.e4 c5 is the full Sicilian Defense name", () => {
  const r = resolveOpening(["e4", "c5"]);
  assert.equal(r.name, "Sicilian Defense");
  assert.equal(r.eco, "B20");
  assert.equal(r.black.family, "Sicilian Defense");
  assert.equal(r.white.family, "King's Pawn Game");
});

test("Najdorf is the exact official variation name", () => {
  const r = resolveOpening(["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"]);
  assert.equal(r.name, "Sicilian Defense: Najdorf Variation");
  assert.equal(r.family, "Sicilian Defense");
  assert.equal(r.variation, "Najdorf Variation");
  assert.equal(r.eco, "B90");
});

test("Ruy Lopez is named after White's Bb5", () => {
  const r = resolveOpening(["e4", "e5", "Nf3", "Nc6", "Bb5"]);
  assert.equal(r.name, "Ruy Lopez");
  assert.match(r.eco || "", /^C6/);
  assert.equal(r.white.family, "Ruy Lopez");
});

test("next-move names update from the extra ply", () => {
  const n = nameAfterMove(["e4"], "c5");
  assert.ok(n);
  assert.equal(n.name, "Sicilian Defense");
  const italian = matchEco(["e4", "e5", "Nf3", "Nc6", "Bc4"]);
  assert.ok(italian);
  assert.match(italian.name, /Italian Game/);
});

test("check symbols still name White and Black", () => {
  const r = resolveOpening(["e4+", "c5"]);
  assert.notEqual(r.white.name, "Starting position");
  assert.notEqual(r.black.name, "Starting position");
  assert.equal(r.white.family, "King's Pawn Game");
  assert.equal(r.black.family, "Sicilian Defense");
});

test("explorer name fills White/Black if the book misses a ply", () => {
  const r = resolveOpening(["e4", "c5", "a3"], { eco: "B20", name: "Sicilian Defense: Mengarini" });
  assert.notEqual(r.white.name, "Starting position");
  assert.notEqual(r.black.name, "Starting position");
  assert.match(r.name, /Sicilian/);
});
