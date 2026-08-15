import { NextResponse } from "next/server";
import { createRoom, listOpenRooms } from "@/lib/multiplayer/store";
import { guardWrite } from "@/lib/security/guardWrite";

export const dynamic = "force-dynamic";

export async function GET() {
  const rooms = await listOpenRooms();
  return NextResponse.json({ rooms });
}

export async function POST(req: Request) {
  const blocked = guardWrite(req, "mp-create", 12, 60_000);
  if (blocked) return blocked;
  try {
    const body = (await req.json()) as {
      name?: string;
      rating?: number;
      timeControl?: string;
      baseMs?: number;
      rated?: boolean;
      public?: boolean;
      variant?: "standard" | "chess960" | "crazyhouse" | "kingofthehill";
    };
    const { room, playerId } = await createRoom({
      name: body.name || "Player",
      rating: body.rating,
      timeControl: body.timeControl,
      baseMs: body.baseMs,
      rated: body.rated,
      public: body.public,
      variant: body.variant,
    });
    return NextResponse.json({ room, playerId });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Create failed" },
      { status: 400 },
    );
  }
}
