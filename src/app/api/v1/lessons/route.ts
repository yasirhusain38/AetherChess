import { NextResponse } from "next/server";
import { COURSES } from "@/lib/learn/courses";
import { clientKey, rateLimit } from "@/lib/security/rateLimit";

export async function GET(req: Request) {
  const lim = rateLimit(clientKey(req, "v1"), 60, 60_000);
  if (!lim.ok) return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  return NextResponse.json({
    lessons: COURSES.map((c) => ({
      slug: c.slug,
      title: c.title,
      level: c.level,
      minutes: c.minutes,
      url: `/learn/courses/${c.slug}`,
    })),
  });
}
