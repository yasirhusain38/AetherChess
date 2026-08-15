import { NextResponse } from "next/server";
import { joinRoom } from "@/lib/multiplayer/store";
import { guardWrite } from "@/lib/security/guardWrite";

export async function POST(req: Request) {
  const blocked = guardWrite(req, "mp-join", 20, 60_000);
  if (blocked) return blocked;
  try {
    const body = (await req.json()) as {
      code?: string;
      name?: string;
      rating?: number;
    };
    if (!body.code) throw new Error("Code required");
    const { room, playerId } = await joinRoom(
      body.code,
      body.name || "Guest",
      body.rating ?? 1200,
    );
    return NextResponse.json({ room, playerId });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Join failed" },
      { status: 400 },
    );
  }
}
