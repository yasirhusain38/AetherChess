import { NextResponse } from "next/server";
import { CALENDAR } from "@/lib/events/calendar";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";

export async function GET(req: Request) {
  const lim = rateLimit(clientKey(req, "v1"), 60, 60_000);
  if (!lim.ok) return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  return NextResponse.json({ events: CALENDAR });
}
