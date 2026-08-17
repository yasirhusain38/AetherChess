/**
 * Flatten lichess-org/chess-openings TSV volumes into a compact JSON book.
 * Source: https://github.com/lichess-org/chess-openings
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ecoDir = join(root, "src", "lib", "chess", "eco");
const outFile = join(root, "src", "lib", "chess", "ecoBook.json");

function pgnToSans(pgn) {
  return pgn
    .replace(/\{[^}]*\}/g, " ")
    .replace(/\d+\.(\.\.)?/g, " ")
    .replace(/[+#?!]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const files = readdirSync(ecoDir)
  .filter((f) => f.endsWith(".tsv"))
  .sort();

/** @type {Map<string, [string, string, string]>} */
const byKey = new Map();

for (const file of files) {
  const text = readFileSync(join(ecoDir, file), "utf8");
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line || i === 0 && line.startsWith("eco")) continue;
    const parts = line.split("\t");
    if (parts.length < 3) continue;
    const eco = parts[0].trim();
    const pgn = parts[parts.length - 1].trim();
    const name = parts.slice(1, -1).join(" ").trim();
    if (!eco || !name || !pgn.startsWith("1.")) continue;
    const sans = pgnToSans(pgn);
    if (!sans.length) continue;
    const key = sans.join(" ");
    const prev = byKey.get(key);
    // Prefer the longer official name when two rows share a line.
    if (!prev || name.length >= prev[1].length) {
      byKey.set(key, [eco, name, key]);
    }
  }
}

const entries = [...byKey.values()].sort((a, b) => {
  const ply = a[2].split(" ").length - b[2].split(" ").length;
  if (ply) return ply;
  return a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]);
});

writeFileSync(
  outFile,
  JSON.stringify({
    source: "lichess-org/chess-openings",
    count: entries.length,
    entries,
  }),
);

console.log(`Wrote ${entries.length} named openings → ${outFile}`);
