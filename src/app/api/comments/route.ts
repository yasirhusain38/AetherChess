import { NextRequest, NextResponse } from "next/server";
import { addComment, listComments } from "@/lib/community/comments";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const thread = req.nextUrl.searchParams.get("thread") || "";
  if (!thread) return NextResponse.json({ comments: [] });
  const comments = await listComments(thread);
  return NextResponse.json({ comments });
}

export async function POST(req: Request) {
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
