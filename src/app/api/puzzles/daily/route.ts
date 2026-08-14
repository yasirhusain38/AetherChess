import { NextResponse } from "next/server";
import { puzzleFromLichess } from "@/lib/puzzles/lichess";
import { PUZZLES } from "@/lib/puzzles";

export const revalidate = 3600;

export async function GET() {
  try {
    const r = await fetch("https://lichess.org/api/puzzle/daily", {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    });
    if (!r.ok) throw new Error("lichess");
    const data = await r.json();
    const puzzle = puzzleFromLichess(data);
    if (!puzzle) throw new Error("parse");
    return NextResponse.json({ puzzle, source: "lichess" });
  } catch {
    const day = Math.floor(Date.now() / 86_400_000);
    const puzzle = PUZZLES[day % PUZZLES.length];
    return NextResponse.json({ puzzle, source: "local" });
  }
}
