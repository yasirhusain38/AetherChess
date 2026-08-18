import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";
import { getRazorpay, razorpayKeys } from "@/lib/payments/razorpay";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const limited = rateLimit(clientKey(req, "create-order"), 12, 60_000);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many donation attempts. Try again shortly." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSec) } },
    );
  }

  if (!razorpayKeys().configured) {
    return NextResponse.json({ error: "Donations are not configured." }, { status: 401 });
  }

  let body: { amount?: number; currency?: string };
  try {
    body = (await req.json()) as { amount?: number; currency?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const amount = Math.round(Number(body.amount));
  const currency = (body.currency || "INR").toUpperCase();
  if (!Number.isFinite(amount) || amount < 100) {
    return NextResponse.json(
      { error: "Minimum donation is $1.00 (100 cents)." },
      { status: 400 },
    );
  }
  if (currency !== "USD") {
    return NextResponse.json({ error: "Only USD is accepted." }, { status: 400 });
  }

  try {
    const order = await getRazorpay().orders.create({
      amount,
      currency,
      receipt: `aether_${Date.now()}`,
      notes: { purpose: "donation" },
    });
    return NextResponse.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Razorpay order failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
