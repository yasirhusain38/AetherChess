import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const fen = req.nextUrl.searchParams.get("fen") || "";
  if (!fen) return NextResponse.json({ error: "fen required" }, { status: 400 });
  try {
    const url = `https://tablebase.lichess.ovh/standard?fen=${encodeURIComponent(fen)}`;
    const r = await fetch(url, { headers: { Accept: "application/json" } });
    if (!r.ok) {
      return NextResponse.json({ error: "Tablebase unavailable" }, { status: 502 });
    }
    const data = await r.json();
    return NextResponse.json({
      category: data.category,
      dtz: data.dtz,
      dtm: data.dtm,
      checkmate: data.checkmate,
      stalemate: data.stalemate,
      moves: (data.moves || []).slice(0, 8).map(
        (m: { san?: string; uci?: string; category?: string; dtz?: number; dtm?: number }) => ({
          san: m.san,
          uci: m.uci,
          category: m.category,
          dtz: m.dtz,
          dtm: m.dtm,
        }),
      ),
    });
  } catch {
    return NextResponse.json({ error: "Tablebase fetch failed" }, { status: 502 });
  }
}
