import { NextResponse } from "next/server";
import { OPENING_ENTITIES } from "@/lib/seo/entities";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";

export async function GET(req: Request) {
  const lim = rateLimit(clientKey(req, "v1"), 60, 60_000);
  if (!lim.ok) return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  return NextResponse.json({
    openings: OPENING_ENTITIES.map((o) => ({
      slug: o.slug,
      name: o.name,
      eco: o.eco,
      url: `/openings/${o.slug}`,
    })),
  });
}
