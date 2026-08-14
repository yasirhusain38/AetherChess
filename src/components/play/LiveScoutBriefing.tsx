"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Crosshair, Loader2 } from "lucide-react";
import { fetchLiveBrief, type LiveBrief } from "@/lib/scout/liveBrief";
import { upsertTwin } from "@/lib/twin/ladder";

export function LiveScoutBriefing({
  opponentName,
  myColor,
}: {
  opponentName: string;
  myColor: "w" | "b" | null;
}) {
  const [brief, setBrief] = useState<LiveBrief | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!opponentName || opponentName === "Waiting…") return;
    let cancelled = false;
    setLoading(true);
    void fetchLiveBrief(opponentName).then((b) => {
      if (!cancelled) {
        setBrief(b);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [opponentName]);

  if (!opponentName || opponentName === "Waiting…") {
    return (
      <div className="rounded-xl border border-white/10 p-3 text-xs text-[var(--text-dim)]">
        Scout briefing unlocks when the opponent sits down.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="section-title flex items-center gap-1 mb-0">
          <Crosshair size={11} /> Pre-game Scout
        </div>
        {brief && (
          <span className="text-[10px] uppercase text-[var(--text-dim)]">
            {brief.source === "live" ? "live handle" : "style model"}
          </span>
        )}
      </div>
      {loading && !brief && (
        <p className="text-xs text-[var(--text-muted)] flex items-center gap-1">
          <Loader2 size={12} className="animate-spin" /> Generating briefing…
        </p>
      )}
      {brief && (
        <>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">{brief.headline}</p>
          <ul className="text-[11px] space-y-1">
            {brief.openings.map((o) => (
              <li key={o.name} className="flex justify-between gap-2">
                <span>
                  {o.name}{" "}
                  <span className="text-[var(--text-dim)]">({o.as})</span>
                </span>
                <span className="font-mono text-amber-300">{o.score}%</span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-[var(--text-dim)]">
            Time-trouble risk {brief.timeTrouble}/100 · tilt after loss {brief.tilt}/100
            {myColor ? ` · you are ${myColor === "w" ? "White" : "Black"}` : ""}
          </p>
          {brief.tips[0] && (
            <p className="text-[11px] text-emerald-200/90">Tip: {brief.tips[0]}</p>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href={`/scout?q=${encodeURIComponent(brief.username)}`}
              className="btn btn-ghost !py-1 !text-[11px]"
            >
              Full dossier
            </Link>
            <button
              type="button"
              className="btn btn-secondary !py-1 !text-[11px]"
              onClick={() =>
                upsertTwin({
                  name: brief.username,
                  repertoire: brief.openings.map((o) => o.name),
                })
              }
            >
              Save Twin
            </button>
          </div>
        </>
      )}
    </div>
  );
}
