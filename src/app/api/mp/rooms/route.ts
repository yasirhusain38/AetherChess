import { NextResponse } from "next/server";
import { createRoom, listOpenRooms } from "@/lib/multiplayer/store";

export async function GET() {
  const rooms = await listOpenRooms();
  return NextResponse.json({ rooms });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      rating?: number;
      timeControl?: string;
      baseMs?: number;
    };
    const { room, playerId } = await createRoom({
      name: body.name || "Player",
      rating: body.rating,
      timeControl: body.timeControl,
      baseMs: body.baseMs,
    });
    return NextResponse.json({ room, playerId });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Create failed" },
      { status: 400 },
    );
  }
}
