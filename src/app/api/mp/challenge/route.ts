import { NextResponse } from "next/server";
import {
  acceptChallenge,
  createChallenge,
  getChallenge,
} from "@/lib/multiplayer/challenges";
import { guardWrite } from "@/lib/security/guardWrite";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const ch = await getChallenge(id);
  if (!ch) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ challenge: ch });
}

export async function POST(req: Request) {
  const blocked = guardWrite(req, "mp-challenge", 12, 60_000);
  if (blocked) return blocked;
  try {
    const body = await req.json();
    if (body.action === "create") {
      const ch = await createChallenge({
        fromName: body.name || "Player",
        fromRating: Number(body.rating ?? 1200),
        timeControl: body.timeControl,
        rated: body.rated,
        message: body.message,
      });
      return NextResponse.json({
        challenge: ch,
        url: `/play/challenge/${ch.id}`,
      });
    }
    if (body.action === "accept") {
      const r = await acceptChallenge(
        body.id,
        body.name || "Guest",
        Number(body.rating ?? 1200),
      );
      return NextResponse.json(r);
    }
    throw new Error("Unknown action");
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
