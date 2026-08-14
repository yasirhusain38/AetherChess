import { NextRequest, NextResponse } from "next/server";
import { puzzleFromLichess } from "@/lib/puzzles/lichess";
import { PUZZLES, puzzlesByTheme, randomPuzzle } from "@/lib/puzzles";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const angle = req.nextUrl.searchParams.get("angle") || "";
  const url = new URL("https://lichess.org/api/puzzle/next");
  if (angle && angle !== "All") url.searchParams.set("angle", angle);
  try {
    const r = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!r.ok) throw new Error("lichess");
    const data = await r.json();
    const puzzle = puzzleFromLichess(data);
    if (!puzzle) throw new Error("parse");
    return NextResponse.json({ puzzle, source: "lichess" });
  } catch {
    const pool = angle && angle !== "All" ? puzzlesByTheme(angle) : PUZZLES;
    return NextResponse.json({
      puzzle: randomPuzzle(pool.length ? pool : PUZZLES),
      source: "local",
    });
  }
}
