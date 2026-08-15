import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";

export async function POST(req: Request) {
  const lim = rateLimit(clientKey(req, "v1-analysis"), 10, 60_000);
  if (!lim.ok) return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  try {
    const body = await req.json();
    const pgn = String(body.pgn || "");
    if (pgn.length < 10) throw new Error("pgn required");
    if (pgn.length > 20000) throw new Error("pgn too large");
    return NextResponse.json({
      accepted: true,
      reviewUrl: `/review?pgn=${encodeURIComponent(pgn.slice(0, 1800))}`,
      note: "Deep Stockfish analysis runs in the browser (WASM). This endpoint only validates and returns a review URL.",
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
