import { NextRequest, NextResponse } from "next/server";
import { getPublicProfile, listPublicGamesFor, publishProfile } from "@/lib/social/publicArchive";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug") || "";
  if (!slug) return NextResponse.json({ error: "slug required" }, { status: 400 });
  const profile = await getPublicProfile(slug);
  if (!profile) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const games = await listPublicGamesFor(slug);
  return NextResponse.json({ profile, games });
}

export async function POST(req: Request) {
  const lim = rateLimit(clientKey(req, "public"), 8, 60_000);
  if (!lim.ok) return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  try {
    const body = await req.json();
    const { profile, published } = await publishProfile({
      name: String(body.name || "Player"),
      bio: body.bio,
      ratings: body.ratings,
      games: body.games,
    });
    return NextResponse.json({
      profile,
      games: published,
      url: `/u/${profile.slug}`,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Publish failed" },
      { status: 400 },
    );
  }
}
