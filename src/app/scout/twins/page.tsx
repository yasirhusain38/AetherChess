"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bot, Plus, Trash2, Swords } from "lucide-react";
import {
  listTwins,
  removeTwin,
  twinPlayHref,
  twinScore,
  upsertTwin,
  type TwinRecord,
} from "@/lib/twin/ladder";
import { cn } from "@/lib/utils";

export default function TwinLadderPage() {
  const [tick, setTick] = useState(0);
  const twins = useMemo(() => {
    void tick;
    return listTwins().sort((a, b) => twinScore(b) - twinScore(a) || b.lastPlayed - a.lastPlayed);
  }, [tick]);
  const [name, setName] = useState("");
  const [rep, setRep] = useState("e4 e5 Nf3 Nc6");

  const add = () => {
    if (!name.trim()) return;
    upsertTwin({
      name: name.trim(),
      repertoire: rep.trim().split(/\s+/).filter(Boolean),
    });
    setName("");
    setTick((t) => t + 1);
  };

  return (
    <div className="fade-up space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="section-title">Differentiators</div>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
            <Bot className="text-amber-400" />
            Twin Bot ladder
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Behavioral simulation from repertoire stats — not a perfect reproduction of a human.
            Play them on demand and track a private W/L board.
          </p>
          <p className="text-xs text-amber-300 mt-1">
            Honest label: Twin is a style model (openings + aggression), not their mind.
          </p>
        </div>
        <Link href="/scout" className="btn btn-secondary !text-sm">
          Scout a player
        </Link>
      </div>

      <div className="panel p-4 space-y-3">
        <div className="section-title">Add a Twin</div>
        <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-2">
          <input
            className="input"
            placeholder="Name (e.g. Hikaru)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="input font-mono text-sm"
            placeholder="Repertoire SANs"
            value={rep}
            onChange={(e) => setRep(e.target.value)}
          />
          <button type="button" className="btn btn-primary" onClick={add}>
            <Plus size={16} /> Add
          </button>
        </div>
      </div>

      {twins.length === 0 && (
        <div className="panel p-8 text-center text-sm text-[var(--text-muted)]">
          Empty roster. Scout someone and click <strong>Train Twin Bot</strong>, or add a name
          above.
        </div>
      )}

      <ol className="space-y-2">
        {twins.map((t, i) => (
          <TwinRow
            key={t.id}
            t={t}
            rank={i + 1}
            onRemove={() => {
              removeTwin(t.id);
              setTick((n) => n + 1);
            }}
          />
        ))}
      </ol>
    </div>
  );
}

function TwinRow({
  t,
  rank,
  onRemove,
}: {
  t: TwinRecord;
  rank: number;
  onRemove: () => void;
}) {
  const games = t.wins + t.losses + t.draws;
  return (
    <li
      className={cn(
        "panel p-3 flex flex-wrap items-center gap-3",
        rank === 1 && games > 0 && "border-amber-500/30",
      )}
    >
      <span className="font-mono text-[var(--text-dim)] w-6">{rank}.</span>
      <div className="min-w-0 flex-1">
        <div className="font-semibold truncate">{t.name}</div>
        <div className="text-[11px] text-[var(--text-dim)] font-mono truncate">
          {t.repertoire.slice(0, 8).join(" ") || "generic book"}
        </div>
      </div>
      <div className="text-right text-xs font-mono">
        <div className="text-emerald-300">
          {t.wins}W {t.draws}D {t.losses}L
        </div>
        <div className="text-[var(--text-dim)]">{twinScore(t)} pts</div>
      </div>
      <Link href={twinPlayHref(t)} className="btn btn-primary !py-1.5 !text-xs">
        <Swords size={12} /> Play
      </Link>
      <button type="button" className="btn btn-ghost !p-2" aria-label="Remove" onClick={onRemove}>
        <Trash2 size={14} />
      </button>
    </li>
  );
}
