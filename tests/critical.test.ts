import assert from "node:assert/strict";
import { test } from "node:test";
import { Chess } from "chess.js";
import { applyGlicko2 } from "../src/lib/chess/glicko2.ts";
import { gradeFromCpl, gradeLabel } from "../src/lib/review/classify.ts";
import { matchPuzzleSan as matchSan } from "../src/lib/puzzles.ts";
import { parseClkRemaining, spentFromRemaining, analyzeTimeUsage } from "../src/lib/review/timeIntel.ts";
import { assessGameFairPlay } from "../src/lib/fairplay/signals.ts";
import { classifyGame } from "../src/lib/chess/analysis.ts";
import type { ReviewMove } from "../src/lib/review/types.ts";

test("Glicko-2: winner rating rises, loser falls", () => {
  const w = { rating: 1500, rd: 80, vol: 0.06 };
  const b = { rating: 1500, rd: 80, vol: 0.06 };
  const { a, b: nb } = applyGlicko2(w, b, 1);
  assert.ok(a.rating > 1500, `winner ${a.rating}`);
  assert.ok(nb.rating < 1500, `loser ${nb.rating}`);
});

test("gradeFromCpl: book, best, clown", () => {
  assert.equal(gradeFromCpl(0, { isBook: true }), "book");
  assert.equal(gradeFromCpl(0, { isBest: true }), "best");
  assert.equal(gradeFromCpl(600, { wasWinning: true }), "clown");
  assert.equal(gradeLabel("sigma"), "Sigma");
});

test("puzzle SAN match ignores check symbols", () => {
  assert.equal(matchSan("Qa8#", "Qa8"), true);
  assert.equal(matchSan("Nxe5+", "Nxe5"), true);
  assert.equal(matchSan("e4", "d4"), false);
});

test("PGN %clk remaining parses and spends", () => {
  const pgn = `1. e4 {[%clk 0:04:59]} e5 {[%clk 0:04:58]} 2. Nf3 {[%clk 0:04:50]}`;
  const rem = parseClkRemaining(pgn);
  assert.equal(rem.length, 3);
  assert.equal(rem[0], 299_000);
  const spent = spentFromRemaining(rem);
  assert.equal(spent[2], 9000); // white 4:59 → 4:50
});

test("time intel is honest with no clocks", () => {
  const r = analyzeTimeUsage([]);
  assert.equal(r.source, "none");
  assert.equal(r.score, 0);
});

test("scholar mate is checkmate under chess.js", () => {
  const c = new Chess();
  for (const san of ["e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6", "Qxf7#"]) {
    c.move(san);
  }
  assert.equal(c.isCheckmate(), true);
  assert.equal(c.turn(), "b");
});

test("antichess-style: capture exists so quiet king move is illegal", () => {
  const c = new Chess("4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1");
  const all = c.moves({ verbose: true });
  const caps = all.filter((m) => m.captured);
  assert.ok(caps.length > 0);
  const quiet = all.find((m) => m.from === "e1" && m.to === "e2");
  assert.ok(quiet);
  assert.equal(caps.some((m) => m.from === quiet!.from && m.to === quiet!.to), false);
});

test("classifyGame is cached and classifies a short PGN", () => {
  const pgn = "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5";
  const a = classifyGame(pgn);
  const b = classifyGame(pgn);
  assert.equal(a.moves.length, 6);
  assert.equal(a, b);
  assert.ok(a.accuracyWhite > 0);
});

test("fair-play does not accuse a short quiet game", () => {
  const moves = [
    { san: "e4", bestMoveSan: "d4", cpl: 20, timeSpentMs: 3000, color: "w", grade: "good" },
    { san: "e5", bestMoveSan: "e5", cpl: 0, timeSpentMs: 2500, color: "b", grade: "best" },
  ] as ReviewMove[];
  const a = assessGameFairPlay({ moves });
  assert.equal(a.risk, "low");
  assert.ok(a.policy.includes("Internal"));
});
