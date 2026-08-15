import { NextRequest, NextResponse } from "next/server";

/**
 * Proxy to Lichess Opening Explorer (masters / lichess DBs).
 * Keeps the client free of CORS and allows future caching / aggregation.
 * Docs: https://lichess.org/api#tag/Opening-Explorer
 */
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const fen = searchParams.get("fen");
  const play = searchParams.get("play") || ""; // UCI moves comma-separated
  const speeds = searchParams.get("speeds") || ""; // bullet,blitz,rapid,classical
  const ratings = searchParams.get("ratings") || ""; // 1600,1800,2000,2200,2500
  const source = searchParams.get("source") || "lichess"; // lichess | masters
  const player = searchParams.get("player"); // optional player explorer
  const color = searchParams.get("color") || "white";
  const since = searchParams.get("since") || "";
  const until = searchParams.get("until") || "";

  try {
    let url: string;
    if (player) {
      // Player opening explorer
      const u = new URL(`https://explorer.lichess.ovh/player`);
      u.searchParams.set("player", player);
      u.searchParams.set("color", color);
      if (play) u.searchParams.set("play", play);
      if (fen) u.searchParams.set("fen", fen);
      u.searchParams.set("recentGames", "0");
      url = u.toString();
    } else if (source === "masters") {
      const u = new URL("https://explorer.lichess.ovh/masters");
      if (fen) u.searchParams.set("fen", fen);
      if (play) u.searchParams.set("play", play);
      if (since) u.searchParams.set("since", since);
      if (until) u.searchParams.set("until", until);
      u.searchParams.set("topGames", "4");
      url = u.toString();
    } else {
      const u = new URL("https://explorer.lichess.ovh/lichess");
      if (fen) u.searchParams.set("fen", fen);
      if (play) u.searchParams.set("play", play);
      if (speeds) u.searchParams.set("speeds", speeds);
      if (ratings) u.searchParams.set("ratings", ratings);
      u.searchParams.set("topGames", "2");
      u.searchParams.set("recentGames", "0");
      url = u.toString();
    }

    const r = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    });
    if (!r.ok) {
      const text = await r.text().catch(() => "");
      return NextResponse.json(
        { error: "Explorer upstream failed", status: r.status, detail: text.slice(0, 200) },
        { status: 502 },
      );
    }
    const data = await r.json();
    return NextResponse.json(
      {
        source: player ? "player" : source,
        white: data.white ?? 0,
        draws: data.draws ?? 0,
        black: data.black ?? 0,
        moves: (data.moves || []).map(
          (m: {
            uci: string;
            san: string;
            white: number;
            draws: number;
            black: number;
            averageRating?: number;
          }) => ({
            uci: m.uci,
            san: m.san,
            white: m.white,
            draws: m.draws,
            black: m.black,
            games: (m.white || 0) + (m.draws || 0) + (m.black || 0),
            averageRating: m.averageRating,
          }),
        ),
        opening: data.opening ?? null,
        topGames: data.topGames ?? [],
        recentGames: data.recentGames ?? [],
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      },
    );
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Explorer failed" },
      { status: 500 },
    );
  }
}
