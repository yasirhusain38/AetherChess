import { NextResponse } from "next/server";
import { enqueueCase, listCases, updateCase } from "@/lib/fairplay/queue";
import type { FairPlayAssessment } from "@/lib/fairplay/signals";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET() {
  const cases = await listCases();
  return NextResponse.json({ cases });
}

export async function POST(req: Request) {
  const lim = rateLimit(clientKey(req, "fairplay"), 30, 60_000);
  if (!lim.ok) return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  try {
    const body = await req.json();
    if (body.action === "update") {
      const row = await updateCase(String(body.id), {
        status: body.status,
        note: body.note,
      });
      return NextResponse.json({ case: row });
    }
    const assessment = body.assessment as FairPlayAssessment;
    if (!assessment?.risk) throw new Error("assessment required");
    const row = await enqueueCase({
      subject: String(body.subject || "unknown"),
      gameRef: body.gameRef,
      assessment,
    });
    return NextResponse.json({ case: row });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
