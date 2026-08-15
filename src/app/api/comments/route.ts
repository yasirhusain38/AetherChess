import { NextRequest, NextResponse } from "next/server";
import { addComment, listComments } from "@/lib/community/comments";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const thread = req.nextUrl.searchParams.get("thread") || "";
  if (!thread) return NextResponse.json({ comments: [] });
  const comments = await listComments(thread);
  return NextResponse.json({ comments });
}

export async function POST(req: Request) {
  const lim = rateLimit(clientKey(req, "comments"), 12, 60_000);
  if (!lim.ok) {
    return NextResponse.json({ error: `Rate limited. Retry in ${lim.retryAfterSec}s` }, { status: 429 });
  }
  try {
    const body = await req.json();
    const row = await addComment({
      thread: String(body.thread || ""),
      name: String(body.name || ""),
      body: String(body.body || ""),
    });
    return NextResponse.json({ comment: row });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
