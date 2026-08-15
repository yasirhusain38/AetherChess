import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";

/** Shared write gate: sliding-window rate limit. Does not invent auth/session. */
export function guardWrite(
  req: Request,
  bucket: string,
  max = 20,
  windowMs = 60_000,
): NextResponse | null {
  const lim = rateLimit(clientKey(req, bucket), max, windowMs);
  if (lim.ok) return null;
  return NextResponse.json(
    { error: `Rate limited. Retry in ${lim.retryAfterSec}s` },
    {
      status: 429,
      headers: { "Retry-After": String(lim.retryAfterSec) },
    },
  );
}
