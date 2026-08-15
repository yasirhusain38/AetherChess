"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Wifi } from "lucide-react";

type OpenRoom = {
  id: string;
  code: string;
  host: string;
  timeControl: string;
  rating: number;
  rated?: boolean;
  variant?: string;
};

/** Real open rooms from the live API — empty if the pool is empty. */
export function LiveRoomsPeek() {
  const [rooms, setRooms] = useState<OpenRoom[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/mp/rooms", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setRooms(d.rooms || []);
      })
      .catch(() => {
        if (!cancelled) setRooms([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="panel p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="section-title flex items-center gap-2">
          <Wifi size={12} /> Open rooms now
        </div>
        <Link href="/play/live" className="text-xs text-amber-400 hover:underline">
          Sit at a board →
        </Link>
      </div>
      {rooms === null && <p className="text-sm text-[var(--text-dim)]">Checking the pool…</p>}
      {rooms && rooms.length === 0 && (
        <p className="text-sm text-[var(--text-muted)]">
          No public rooms waiting. Create one — we do not invent opponents.
        </p>
      )}
      {rooms && rooms.length > 0 && (
        <ul className="space-y-1.5">
          {rooms.slice(0, 5).map((r) => (
            <li key={r.id}>
              <Link
                href={`/play/live?code=${encodeURIComponent(r.code)}`}
                className="flex items-center justify-between gap-2 text-sm rounded-xl border border-white/8 px-3 py-2 hover:border-emerald-500/30"
              >
                <span className="truncate">
                  {r.host} · {r.timeControl}
                  {r.variant && r.variant !== "standard" ? ` · ${r.variant}` : ""}
                </span>
                <span className="font-mono text-xs text-[var(--text-dim)]">{r.code}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
