"use client";

import { useMemo, useState } from "react";
import { BookOpen, Search } from "lucide-react";
import {
  ecoSource,
  openingsByFamily,
  searchEcoOpenings,
  type EcoEntry,
} from "@/lib/chess/ecoLookup";
import { cn } from "@/lib/utils";

const PINNED = [
  "Sicilian Defense",
  "King's Pawn Game",
  "Ruy Lopez",
  "Italian Game",
  "French Defense",
  "Caro-Kann Defense",
  "Queen's Pawn Game",
  "Queen's Gambit Declined",
  "Queen's Gambit Accepted",
  "Slav Defense",
  "King's Indian Defense",
  "Nimzo-Indian Defense",
  "Grünfeld Defense",
  "English Opening",
  "Scotch Game",
  "Pirc Defense",
  "Scandinavian Defense",
  "Alekhine Defense",
  "London System",
  "Catalan Opening",
  "King's Gambit",
  "Petrov's Defense",
  "Two Knights Defense",
];

export function OpeningPracticePicker({
  onPick,
}: {
  onPick: (entry: EcoEntry) => void;
}) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const { count } = ecoSource();

  const families = useMemo(() => {
    const grouped = openingsByFamily();
    const names = [...grouped.keys()].sort((a, b) => {
      const pa = PINNED.indexOf(a);
      const pb = PINNED.indexOf(b);
      if (pa >= 0 || pb >= 0) {
        if (pa < 0) return 1;
        if (pb < 0) return -1;
        return pa - pb;
      }
      return a.localeCompare(b);
    });
    return names.map((name) => ({ name, entries: grouped.get(name)! }));
  }, []);

  const hits = useMemo(() => (q.trim() ? searchEcoOpenings(q, 100) : []), [q]);

  return (
    <div className="panel p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="section-title flex items-center gap-2">
            <BookOpen size={12} /> Practice an opening
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {count.toLocaleString()} official names from the world ECO book. Pick a line —
            the board jumps there and names update as you move.
          </p>
        </div>
        <button type="button" className="btn btn-secondary !text-xs" onClick={() => setOpen((v) => !v)}>
          {open ? "Hide list" : "Browse all"}
        </button>
      </div>
      <label className="flex items-center gap-2 input !py-1.5">
        <Search size={14} className="text-[var(--text-dim)] shrink-0" />
        <input
          className="bg-transparent outline-none w-full text-sm"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            if (!open) setOpen(true);
          }}
          placeholder="Najdorf, Ruy Lopez, B90, Italian…"
        />
      </label>
      {open && (
        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
          {q.trim() ? (
            hits.length === 0 ? (
              <p className="text-xs text-[var(--text-dim)]">No opening matches that search.</p>
            ) : (
              <ul className="space-y-0.5">
                {hits.map((e) => (
                  <OpeningRow key={`${e.eco}-${e.name}-${e.sans.join(".")}`} entry={e} onPick={onPick} />
                ))}
              </ul>
            )
          ) : (
            families.map((f) => (
              <details key={f.name} className="group">
                <summary className="cursor-pointer text-sm font-medium list-none flex justify-between gap-2 py-1">
                  <span>{f.name}</span>
                  <span className="text-[10px] font-mono text-[var(--text-dim)]">
                    {f.entries.length}
                  </span>
                </summary>
                <ul className="space-y-0.5 pb-2">
                  {f.entries.slice(0, 40).map((e) => (
                    <OpeningRow key={`${e.eco}-${e.name}-${e.sans.join(".")}`} entry={e} onPick={onPick} />
                  ))}
                  {f.entries.length > 40 && (
                    <li className="text-[10px] text-[var(--text-dim)] px-2">
                      Search to see all {f.entries.length} variations.
                    </li>
                  )}
                </ul>
              </details>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function OpeningRow({ entry, onPick }: { entry: EcoEntry; onPick: (e: EcoEntry) => void }) {
  return (
    <li>
      <button
        type="button"
        className={cn(
          "w-full text-left rounded-lg px-2 py-1.5 hover:bg-white/5 space-y-0.5",
        )}
        onClick={() => onPick(entry)}
      >
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm leading-snug">{entry.name}</span>
          <span className="font-mono text-[10px] text-amber-300 shrink-0">{entry.eco}</span>
        </div>
        <div className="font-mono text-[10px] text-[var(--text-dim)] truncate">
          {entry.sans.map((s, i) => (i % 2 === 0 ? `${i / 2 + 1}.${s}` : s)).join(" ")}
        </div>
      </button>
    </li>
  );
}
