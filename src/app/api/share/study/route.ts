import { NextResponse } from "next/server";
import { shareStudy } from "@/lib/storage/shares";
import { guardWrite } from "@/lib/security/guardWrite";

export async function POST(req: Request) {
  const blocked = guardWrite(req, "share-study", 10, 60_000);
  if (blocked) return blocked;
  try {
    const body = await req.json();
    if (!body?.pgn) throw new Error("pgn required");
    const row = await shareStudy({
      title: body.title || "Shared study",
      description: body.description,
      pgn: String(body.pgn),
      notes: body.notes,
      author: body.author,
    });
    return NextResponse.json({ id: row.id, url: `/study/${row.id}` });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Share failed" },
      { status: 400 },
    );
  }
}
