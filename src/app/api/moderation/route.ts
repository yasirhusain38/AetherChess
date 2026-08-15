import { NextResponse } from "next/server";
import { addReport, listReports, setReportStatus } from "@/lib/moderation/reports";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET() {
  const reports = await listReports();
  return NextResponse.json({ reports });
}

export async function POST(req: Request) {
  const lim = rateLimit(clientKey(req, "mod"), 20, 60_000);
  if (!lim.ok) return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  try {
    const body = await req.json();
    if (body.action === "status") {
      const row = await setReportStatus(String(body.id), body.status);
      return NextResponse.json({ report: row });
    }
    const row = await addReport({
      kind: body.kind || "other",
      reporter: String(body.reporter || "anon"),
      target: String(body.target || ""),
      detail: String(body.detail || ""),
    });
    return NextResponse.json({ report: row });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
