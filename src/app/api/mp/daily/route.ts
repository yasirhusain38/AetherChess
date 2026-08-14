import { NextRequest, NextResponse } from "next/server";
import { listCorrespondence } from "@/lib/multiplayer/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const playerId = req.nextUrl.searchParams.get("playerId") || "";
  if (!playerId) {
    return NextResponse.json({ games: [] });
  }
  const games = await listCorrespondence(playerId);
  return NextResponse.json({ games });
}
