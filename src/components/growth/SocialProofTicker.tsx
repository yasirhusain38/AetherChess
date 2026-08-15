"use client";

import { useEffect, useState } from "react";
import { socialProofStats } from "@/lib/engagement";

/** Your activity only — no invented global crowd. */
export function SocialProofTicker() {
  const [stats, setStats] = useState({
    online: 0,
    scoutsLastHour: 0,
    gamesLastHour: 0,
    improvingThisWeek: 0,
  });

  useEffect(() => {
    setStats(socialProofStats());
  }, []);

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs sm:text-sm text-[var(--text-muted)]">
      On this device:{" "}
      <strong className="text-emerald-300 font-mono">{stats.gamesLastHour}</strong> games ·{" "}
      <strong className="text-amber-300 font-mono">{stats.scoutsLastHour}</strong> scouts ·{" "}
      <strong className="font-mono">{stats.improvingThisWeek}</strong> XP. We do not invent a
      worldwide player count.
    </div>
  );
}
