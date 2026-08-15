import { NextResponse } from "next/server";
import { announce, createClub, joinClub, listClubs } from "@/lib/social/clubsStore";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET() {
  const clubs = await listClubs();
  return NextResponse.json({ clubs });
}

export async function POST(req: Request) {
  const lim = rateLimit(clientKey(req, "clubs"), 15, 60_000);
  if (!lim.ok) return NextResponse.json({ error: "Slow down" }, { status: 429 });
  try {
    const body = await req.json();
    if (body.action === "join") {
      const club = await joinClub(String(body.id), String(body.name || "Player"));
      return NextResponse.json({ club });
    }
    if (body.action === "announce") {
      const club = await announce(String(body.id), String(body.owner || ""), String(body.text || ""));
      return NextResponse.json({ club });
    }
    const club = await createClub({
      name: String(body.name || ""),
      tag: body.tag,
      description: body.description,
      visibility: body.visibility === "private" ? "private" : "public",
      owner: String(body.owner || "Player"),
    });
    return NextResponse.json({ club });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
