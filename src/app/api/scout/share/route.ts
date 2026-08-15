import { NextResponse } from "next/server";
import { saveCard } from "@/lib/scout/cardStore";
import { guardWrite } from "@/lib/security/guardWrite";

export async function POST(req: Request) {
  const blocked = guardWrite(req, "scout-share", 12, 60_000);
  if (blocked) return blocked;
  try {
    const body = await req.json();
    if (!body?.username) throw new Error("username required");
    const card = await saveCard({
      username: String(body.username),
      source: String(body.source || "aether"),
      ratings: body.ratings || {},
      oracleScore: Number(body.oracleScore ?? 50),
      prepScore: Number(body.prepScore ?? 50),
      stalkerScore: Number(body.stalkerScore ?? 50),
      winRate: Number(body.winRate ?? 50),
      gamesAnalyzed: Number(body.gamesAnalyzed ?? 0),
      headline: String(body.headline || "Scout dossier"),
      openings: Array.isArray(body.openings) ? body.openings.slice(0, 5) : [],
      tips: Array.isArray(body.tips) ? body.tips.slice(0, 4) : [],
      weaknesses: Array.isArray(body.weaknesses) ? body.weaknesses.slice(0, 4) : [],
    });
    return NextResponse.json({
      id: card.id,
      url: `/s/${card.id}`,
      shareText: card.shareText,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Share failed" },
      { status: 400 },
    );
  }
}
