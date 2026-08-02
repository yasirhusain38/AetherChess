import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";

export interface SharedStudy {
  id: string;
  title: string;
  description: string;
  pgn: string;
  notes: string;
  author: string;
  createdAt: number;
}

export interface SharedAnalysis {
  id: string;
  title: string;
  pgn: string;
  white: string;
  black: string;
  result: string;
  author: string;
  createdAt: number;
}

const DATA = path.join(process.cwd(), ".data");
const STUDIES = path.join(DATA, "shared-studies.json");
const ANALYSES = path.join(DATA, "shared-analyses.json");

async function ensure(file: string, empty: object) {
  await fs.mkdir(DATA, { recursive: true });
  try {
    await fs.access(file);
  } catch {
    await fs.writeFile(file, JSON.stringify(empty), "utf8");
  }
}

async function readStudies(): Promise<Record<string, SharedStudy>> {
  await ensure(STUDIES, {});
  try {
    return JSON.parse(await fs.readFile(STUDIES, "utf8"));
  } catch {
    return {};
  }
}

async function writeStudies(m: Record<string, SharedStudy>) {
  // keep last 200
  const vals = Object.values(m).sort((a, b) => b.createdAt - a.createdAt).slice(0, 200);
  const next: Record<string, SharedStudy> = {};
  for (const v of vals) next[v.id] = v;
  await fs.writeFile(STUDIES, JSON.stringify(next), "utf8");
}

async function readAnalyses(): Promise<Record<string, SharedAnalysis>> {
  await ensure(ANALYSES, {});
  try {
    return JSON.parse(await fs.readFile(ANALYSES, "utf8"));
  } catch {
    return {};
  }
}

async function writeAnalyses(m: Record<string, SharedAnalysis>) {
  const vals = Object.values(m).sort((a, b) => b.createdAt - a.createdAt).slice(0, 300);
  const next: Record<string, SharedAnalysis> = {};
  for (const v of vals) next[v.id] = v;
  await fs.writeFile(ANALYSES, JSON.stringify(next), "utf8");
}

export async function shareStudy(input: {
  title: string;
  description?: string;
  pgn: string;
  notes?: string;
  author?: string;
}) {
  const all = await readStudies();
  const id = randomBytes(5).toString("hex");
  const row: SharedStudy = {
    id,
    title: input.title.slice(0, 80) || "Shared study",
    description: (input.description || "").slice(0, 200),
    pgn: input.pgn,
    notes: (input.notes || "").slice(0, 4000),
    author: (input.author || "Anonymous").slice(0, 32),
    createdAt: Date.now(),
  };
  all[id] = row;
  await writeStudies(all);
  return row;
}

export async function getSharedStudy(id: string) {
  const all = await readStudies();
  return all[id] ?? null;
}

export async function shareAnalysis(input: {
  title?: string;
  pgn: string;
  white?: string;
  black?: string;
  result?: string;
  author?: string;
}) {
  const all = await readAnalyses();
  const id = randomBytes(5).toString("hex");
  const row: SharedAnalysis = {
    id,
    title: (input.title || "Shared game").slice(0, 80),
    pgn: input.pgn,
    white: (input.white || "White").slice(0, 32),
    black: (input.black || "Black").slice(0, 32),
    result: input.result || "*",
    author: (input.author || "Anonymous").slice(0, 32),
    createdAt: Date.now(),
  };
  all[id] = row;
  await writeAnalyses(all);
  return row;
}

export async function getSharedAnalysis(id: string) {
  const all = await readAnalyses();
  return all[id] ?? null;
}
