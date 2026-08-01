import { NextResponse } from "next/server";
import { getRoom, makeMove, resignRoom } from "@/lib/multiplayer/store";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const room = await getRoom(id);
  if (!room) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ room });
}

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  try {
    const body = (await req.json()) as {
      action: "move" | "resign";
      playerId: string;
      from?: string;
      to?: string;
      promotion?: string;
    };
    if (body.action === "resign") {
      const room = await resignRoom(id, body.playerId);
      return NextResponse.json({ room });
    }
    if (body.action === "move") {
      if (!body.from || !body.to) throw new Error("from/to required");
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
