import { NextResponse } from "next/server";
import { listLiveGames } from "@/lib/multiplayer/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const games = await listLiveGames();
  return NextResponse.json({
    games,
    count: games.length,
    at: Date.now(),
  });
}
