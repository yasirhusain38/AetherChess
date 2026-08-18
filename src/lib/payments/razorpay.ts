import Razorpay from "razorpay";

export function razorpayKeys() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  return {
    keyId,
    keySecret,
    configured: Boolean(keyId && keySecret),
  };
}

export function publicRazorpayKey() {
  return (
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() ||
    process.env.RAZORPAY_KEY_ID?.trim() ||
    ""
  );
}

export function getRazorpay() {
  const { keyId, keySecret, configured } = razorpayKeys();
  if (!configured) {
    throw new Error("Razorpay is not configured");
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export { PAY_LINK } from "@/lib/payments/razorpayPublic";
