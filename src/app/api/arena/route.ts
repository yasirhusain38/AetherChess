import { NextResponse } from "next/server";
import { joinArena, listArenas, reportArenaGame } from "@/lib/arena/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const arenas = await listArenas();
  return NextResponse.json({ arenas });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (body.action === "join") {
      const r = await joinArena(
        body.arenaId,
        body.name || "Player",
        Number(body.rating ?? 1200),
      );
      return NextResponse.json(r);
    }
    if (body.action === "report") {
      const p = await reportArenaGame(
        body.arenaId,
        body.playerId,
        body.result,
      );
      return NextResponse.json({ player: p });
    }
    throw new Error("Unknown action");
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
