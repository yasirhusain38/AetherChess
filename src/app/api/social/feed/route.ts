import { NextResponse } from "next/server";
import { addPost, likePost, listFeed } from "@/lib/social/feed";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET() {
  const posts = await listFeed();
  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  const lim = rateLimit(clientKey(req, "feed"), 20, 60_000);
  if (!lim.ok) {
    return NextResponse.json({ error: "Slow down" }, { status: 429 });
  }
  try {
    const body = await req.json();
    if (body.action === "like") {
      const row = await likePost(String(body.id || ""));
      return NextResponse.json({ post: row });
    }
    const post = await addPost({
      kind: body.kind || "note",
      name: String(body.name || "Anonymous"),
      body: String(body.body || ""),
      pgn: body.pgn,
    });
    return NextResponse.json({ post });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
