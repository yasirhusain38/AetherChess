import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";

export async function GET(req: Request) {
  const lim = rateLimit(clientKey(req, "v1"), 60, 60_000);
  if (!lim.ok) return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  return NextResponse.json({
    note: "Account ratings are not centralized yet. Public ladder is opt-in via /api/social/profile.",
    categories: ["bullet", "blitz", "rapid", "classical", "daily", "tactics", "calculation", "endgame"],
    method: "Glicko-2",
  });
}
