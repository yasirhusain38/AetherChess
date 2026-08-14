import { generateScoutReport, type ScoutReport } from "@/lib/chess/scout";

export interface LiveBrief {
  username: string;
  headline: string;
  openings: { name: string; as: string; score: number }[];
  timeTrouble: number;
  tilt: number;
  tips: string[];
  source: "live" | "model";
}

const cache = new Map<string, { at: number; brief: LiveBrief }>();

export async function fetchLiveBrief(username: string): Promise<LiveBrief> {
  const key = username.trim().toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 10 * 60_000) return hit.brief;

  const model = generateScoutReport(username);
  let brief = briefFromReport(model, "model");

  try {
    const r = await fetch(
      `/api/lichess/user/${encodeURIComponent(username)}`,
      { cache: "no-store" },
    );
    if (r.ok) {
      brief = {
        ...brief,
        source: "live",
        headline: `${username} — live handle found. ${model.summary.slice(0, 120)}`,
      };
    }
  } catch {
    /* keep model */
  }

  cache.set(key, { at: Date.now(), brief });
  return brief;
}

function briefFromReport(r: ScoutReport, source: LiveBrief["source"]): LiveBrief {
  return {
    username: r.username,
    headline: r.summary,
    openings: r.openings.slice(0, 3).map((o) => ({
      name: o.name,
      as: o.as,
      score: o.score,
    })),
    timeTrouble: r.psyche.timePressureBlunders,
    tilt: r.psyche.tiltAfterLoss,
    tips: r.prepTips.slice(0, 3),
    source,
  };
}
