import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    name: "Aether Chess API",
    version: "1.0",
    docs: "/developers",
    endpoints: [
      "GET /api/v1",
      "GET /api/v1/openings",
      "GET /api/v1/puzzles",
      "GET /api/v1/lessons",
      "GET /api/v1/events",
      "GET /api/v1/ratings",
      "POST /api/v1/analysis",
    ],
  });
}
