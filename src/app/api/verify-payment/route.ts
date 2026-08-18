import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { razorpayKeys } from "@/lib/payments/razorpay";

export const dynamic = "force-dynamic";

function signaturesMatch(expected: string, received: string) {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const { keySecret, configured } = razorpayKeys();
  if (!configured) {
    return NextResponse.json({ error: "Donations are not configured." }, { status: 401 });
  }

  let body: {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const orderId = body.razorpay_order_id?.trim();
  const paymentId = body.razorpay_payment_id?.trim();
  const signature = body.razorpay_signature?.trim();
  if (!orderId || !paymentId || !signature) {
    return NextResponse.json({ error: "Missing payment fields." }, { status: 400 });
  }

  const expected = createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  if (!signaturesMatch(expected, signature)) {
    return NextResponse.json({ ok: false, error: "Signature mismatch." }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    order_id: orderId,
    payment_id: paymentId,
  });
}
