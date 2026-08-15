import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";

export type ReportKind = "spam" | "harassment" | "cheat" | "impersonation" | "other";
export type ReportStatus = "open" | "reviewing" | "actioned" | "dismissed" | "appealed";

export interface UserReport {
  id: string;
  kind: ReportKind;
  reporter: string;
  target: string;
  detail: string;
  status: ReportStatus;
  createdAt: number;
}

const FILE = path.join(process.cwd(), ".data", "mod-reports.json");

async function read(): Promise<UserReport[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return [];
  }
}

async function write(rows: UserReport[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(rows.slice(0, 400)), "utf8");
}

export async function addReport(input: {
  kind: ReportKind;
  reporter: string;
  target: string;
  detail: string;
}) {
  const target = input.target.trim().slice(0, 32);
  const detail = input.detail.trim().slice(0, 800);
  if (!target || !detail) throw new Error("Target and detail required");
  const row: UserReport = {
    id: randomBytes(4).toString("hex"),
    kind: input.kind,
    reporter: (input.reporter || "anon").slice(0, 24),
    target,
    detail,
    status: "open",
    createdAt: Date.now(),
  };
  const all = await read();
  all.unshift(row);
  await write(all);
  return row;
}

export async function listReports() {
  return read();
}

export async function setReportStatus(id: string, status: ReportStatus) {
  const all = await read();
  const row = all.find((r) => r.id === id);
  if (!row) throw new Error("Not found");
  row.status = status;
  await write(all);
  return row;
}
