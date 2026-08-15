/** In-memory sliding window. Per-instance only — not a cluster limiter. */
const hits = new Map<string, number[]>();

export function rateLimit(
  key: string,
  max: number,
  windowMs: number,
): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  const prev = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (prev.length >= max) {
    const oldest = prev[0];
    return { ok: false, retryAfterSec: Math.ceil((windowMs - (now - oldest)) / 1000) };
  }
  prev.push(now);
  hits.set(key, prev);
  if (hits.size > 4000) {
    const first = hits.keys().next().value;
    if (first) hits.delete(first);
  }
  return { ok: true, retryAfterSec: 0 };
}

export function clientKey(req: Request, extra = "") {
  const xf = req.headers.get("x-forwarded-for") || "";
  const ip = xf.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  return `${ip}:${extra}`;
}
