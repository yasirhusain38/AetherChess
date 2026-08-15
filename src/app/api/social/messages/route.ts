import { NextRequest, NextResponse } from "next/server";
import { listThread, sendMessage, threadId } from "@/lib/social/messages";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const a = req.nextUrl.searchParams.get("a") || "";
  const b = req.nextUrl.searchParams.get("b") || "";
  if (!a || !b) return NextResponse.json({ messages: [] });
  const messages = await listThread(threadId(a, b));
  return NextResponse.json({ messages, thread: threadId(a, b) });
}

export async function POST(req: Request) {
  const lim = rateLimit(clientKey(req, "dm"), 20, 60_000);
  if (!lim.ok) return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  try {
    const body = await req.json();
    const row = await sendMessage({
      from: String(body.from || ""),
      to: String(body.to || ""),
      body: String(body.body || ""),
    });
    return NextResponse.json({ message: row });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
