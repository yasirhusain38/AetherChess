"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { useStorageEpoch } from "@/lib/hooks/useClientStorage";
import { personalAt, type PersonalExplorerData } from "@/lib/openings/personalExplorer";

/** Repertoire and loss spots from this identity's vault — not a master book. */
export function PersonalOpenings() {
  const epoch = useStorageEpoch();
  const [data, setData] = useState<PersonalExplorerData | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const t = window.setTimeout(() => {
      try {
        setData(personalAt([]));
      } catch {
        setData(null);
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [epoch]);

  if (!data) {
    return (
      <div className="panel p-5">
        <p className="text-sm text-[var(--text-dim)]">Reading your openings…</p>
      </div>
    );
  }

  if (data.repertoire.length === 0) {
    return (
      <div className="panel p-5 space-y-2">
        <div className="section-title flex items-center gap-2">
          <BookOpen size={12} /> Your openings
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          No personal book yet. Play or import games — we do not invent a repertoire.
        </p>
        <Link href="/review" className="btn btn-secondary !text-xs">
          Import games
        </Link>
      </div>
    );
  }

  return (
    <div className="panel p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="section-title flex items-center gap-2">
          <BookOpen size={12} /> Your openings
        </div>
        <Link href="/explore" className="text-xs text-amber-400 hover:underline">
          Explorer →
        </Link>
      </div>
      <ul className="space-y-1.5">
        {data.repertoire.slice(0, 6).map((o) => (
          <li key={o.name} className="flex items-center justify-between gap-2 text-sm">
            <span className="truncate">
              {o.eco ? <span className="font-mono text-[var(--text-dim)] mr-1.5">{o.eco}</span> : null}
              {o.name}
            </span>
            <span className="font-mono text-xs text-[var(--text-muted)] shrink-0">
              {o.score}% · {o.games}
            </span>
          </li>
        ))}
      </ul>
      {data.lossSpots[0] && (
        <p className="text-xs text-[var(--text-dim)]">
          Leak: {data.lossSpots[0].name} ({data.lossSpots[0].losses} loss
          {data.lossSpots[0].losses === 1 ? "" : "es"}). Drill it in the trainer, then Scout the
          next opponent who plays it.
        </p>
      )}
    </div>
  );
}
