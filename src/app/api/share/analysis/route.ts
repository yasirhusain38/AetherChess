import { NextResponse } from "next/server";
import { shareAnalysis } from "@/lib/storage/shares";
import { guardWrite } from "@/lib/security/guardWrite";

export async function POST(req: Request) {
  const blocked = guardWrite(req, "share-analysis", 10, 60_000);
  if (blocked) return blocked;
  try {
    const body = await req.json();
    if (!body?.pgn) throw new Error("pgn required");
    const row = await shareAnalysis({
      title: body.title,
      pgn: String(body.pgn),
      white: body.white,
      black: body.black,
      result: body.result,
      author: body.author,
    });
    return NextResponse.json({ id: row.id, url: `/g/${row.id}`, legacyUrl: `/a/${row.id}` });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Share failed" },
      { status: 400 },
    );
  }
}
