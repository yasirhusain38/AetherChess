import { NextResponse } from "next/server";
import { subscribeEmail } from "@/lib/email/drip";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      name?: string;
      streak?: number;
      friendCode?: string;
    };
    if (!body.email) throw new Error("Email required");
    const sub = await subscribeEmail({
      email: body.email,
      name: body.name,
      streak: body.streak,
      friendCode: body.friendCode,
    });
    return NextResponse.json({ ok: true, email: sub.email });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Subscribe failed" },
      { status: 400 },
    );
  }
}
