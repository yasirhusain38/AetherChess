import { NextResponse } from "next/server";
import {
  cancelQueue,
  enqueueMatch,
  pollQueue,
} from "@/lib/multiplayer/store";
import { guardWrite } from "@/lib/security/guardWrite";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action?: "enqueue" | "poll" | "cancel";
      name?: string;
      rating?: number;
      timeControl?: string;
      rated?: boolean;
      queueId?: string;
    };
    const action = body.action || "enqueue";

    if (action === "cancel") {
      if (!body.queueId) throw new Error("queueId required");
      await cancelQueue(body.queueId);
      return NextResponse.json({ ok: true });
    }

    if (action === "poll") {
      if (!body.queueId) throw new Error("queueId required");
      const r = await pollQueue(body.queueId);
      return NextResponse.json(r);
    }

    const blocked = guardWrite(req, "mp-match", 12, 60_000);
    if (blocked) return blocked;
    const r = await enqueueMatch({
      name: body.name || "Player",
      rating: body.rating ?? 1200,
      timeControl: body.timeControl || "5+0",
      rated: body.rated ?? true,
    });
    return NextResponse.json(r);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Match failed" },
      { status: 400 },
    );
  }
}
