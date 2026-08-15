"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useStorageEpoch } from "@/lib/hooks/useClientStorage";
import { useChessDna } from "@/lib/hooks/useChessDna";
import { listGames } from "@/lib/storage";
import { recommendToday } from "@/lib/training/recommend";

/** Returning-user loop: play → data → DNA → next action. Hidden when empty. */
export function AetherLoop() {
  const epoch = useStorageEpoch();
  const dna = useChessDna(40);
  const [recLine, setRecLine] = useState<{ next: string; href: string } | null>(null);

  useEffect(() => {
    if (!dna) return;
    const t = window.setTimeout(() => {
      try {
        const rec = recommendToday()[0];
        setRecLine({
          next: rec ? `${rec.title} — ${rec.reason}` : dna.trainToday[0]?.title || "Review a game",
          href: rec?.href || "/intelligence",
        });
      } catch {
        setRecLine({ next: "Review a game", href: "/review" });
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [dna]);

  const state = useMemo(() => {
    void epoch;
    if (typeof window === "undefined") return null;
    const games = listGames().length;
    if (!games) return { games: 0, next: null as string | null, href: "/review" };
    return {
      games,
      next: recLine?.next || "Reading your games…",
      href: recLine?.href || "/journey",
    };
  }, [epoch, recLine]);

  if (!state || state.games === 0) return null;

  return (
    <div className="panel p-5 space-y-2 max-w-3xl mx-auto">
      <div className="section-title">Your loop</div>
      <p className="text-sm text-[var(--text-muted)]">
        {state.games} games in the model. Next: {state.next}
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href={state.href} className="btn btn-primary !text-sm">
          Continue
        </Link>
        <Link href="/journey" className="btn btn-ghost !text-sm">
          Full journey
        </Link>
      </div>
    </div>
  );
}
