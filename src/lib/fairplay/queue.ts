import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";
import type { FairPlayAssessment } from "./signals";

export type CaseStatus = "open" | "watching" | "cleared" | "restricted" | "appealed";

export interface FairPlayCase {
  id: string;
  subject: string;
  gameRef?: string;
  assessment: FairPlayAssessment;
  status: CaseStatus;
  notes: string[];
  createdAt: number;
  updatedAt: number;
}

const FILE = path.join(process.cwd(), ".data", "fairplay-cases.json");

async function read(): Promise<Record<string, FairPlayCase>> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}

async function write(m: Record<string, FairPlayCase>) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(m), "utf8");
}

export async function enqueueCase(input: {
  subject: string;
  gameRef?: string;
  assessment: FairPlayAssessment;
}) {
  if (input.assessment.risk === "low") return null;
  const all = await read();
  const id = randomBytes(4).toString("hex");
  const row: FairPlayCase = {
    id,
    subject: input.subject.slice(0, 32),
    gameRef: input.gameRef,
    assessment: input.assessment,
    status: "open",
    notes: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  all[id] = row;
  await write(all);
  return row;
}

export async function listCases() {
  return Object.values(await read()).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function updateCase(
  id: string,
  patch: { status?: CaseStatus; note?: string },
) {
  const all = await read();
  const row = all[id];
  if (!row) throw new Error("Case not found");
  if (patch.status) row.status = patch.status;
  if (patch.note) row.notes.push(patch.note.slice(0, 400));
  row.updatedAt = Date.now();
  await write(all);
  return row;
}
