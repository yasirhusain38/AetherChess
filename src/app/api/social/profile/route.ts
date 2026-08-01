import { NextResponse } from "next/server";
import { getLeaderboard, getProfilesByCodes, upsertProfile } from "@/lib/social/friends";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const codes = searchParams.get("codes");
  if (codes) {
    const list = await getProfilesByCodes(codes.split(",").map((c) => c.trim()));
    return NextResponse.json({ profiles: list });
  }
  const board = await getLeaderboard(40);
  return NextResponse.json({ leaderboard: board });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const profile = await upsertProfile({
      code: body.code,
      name: body.name || "Player",
      rating: Number(body.rating ?? 1200),
      xp: Number(body.xp ?? 40),
      streak: Number(body.streak ?? 1),
      games: Number(body.games ?? 0),
    });
    return NextResponse.json({ profile });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
