import { NextResponse } from "next/server";
import {
  getRoom,
  joinSpectator,
  makeMove,
  resignRoom,
  touchSpectator,
} from "@/lib/multiplayer/store";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const url = new URL(req.url);
  const sinceRev = Number(url.searchParams.get("rev") || 0);
  const spectatorId = url.searchParams.get("spectatorId");

  if (spectatorId) {
    await touchSpectator(id, spectatorId);
  }

  const room = await getRoom(id);
  if (!room) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Cheap not-modified for spectators/players polling
  if (sinceRev > 0 && (room.rev || 0) === sinceRev && room.status === "playing") {
    return NextResponse.json({
      unchanged: true,
      rev: room.rev,
      whiteMs: room.whiteMs,
      blackMs: room.blackMs,
      spectators: room.spectators?.length || 0,
    });
  }

  return NextResponse.json({
    room,
    rev: room.rev,
    spectators: room.spectators?.length || 0,
  });
}

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  try {
    const body = (await req.json()) as {
      action: "move" | "resign" | "spectate";
      playerId?: string;
      spectatorId?: string;
      name?: string;
      from?: string;
      to?: string;
      promotion?: string;
    };
    if (body.action === "spectate") {
      const { room, spectatorId } = await joinSpectator(id, body.name || "Viewer");
      return NextResponse.json({ room, spectatorId });
    }
    if (body.action === "resign") {
      if (!body.playerId) throw new Error("playerId required");
      const room = await resignRoom(id, body.playerId);
      return NextResponse.json({ room });
    }
    if (body.action === "move") {
      if (!body.playerId || !body.from || !body.to) throw new Error("from/to required");
      const room = await makeMove(id, body.playerId, {
        from: body.from,
        to: body.to,
        promotion: body.promotion,
      });
      return NextResponse.json({ room });
    }
    throw new Error("Unknown action");
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
