"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Brain, Crosshair, Target } from "lucide-react";
import { useChessDna } from "@/lib/hooks/useChessDna";
import { useStorageEpoch } from "@/lib/hooks/useClientStorage";
import { getRatings } from "@/lib/chess/rating";
import { cn } from "@/lib/utils";
import { PageLoading } from "@/components/ui/Skeleton";
import { NextLoop } from "@/components/journey/NextLoop";

export default function IntelligencePage() {
  const epoch = useStorageEpoch();
  const dna = useChessDna(40);
  const ratings = useMemo(() => {
    void epoch;
    return typeof window === "undefined" ? null : getRatings();
  }, [epoch]);

  if (!dna) {
    return <PageLoading />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 page-enter">
      <header className="space-y-2">
        <div className="section-title flex items-center gap-2">
          <Brain size={12} className="text-emerald-400" /> Intelligence
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Chess DNA</h1>
        <p className="text-[var(--text-muted)] max-w-2xl leading-relaxed">
          Every imported or played game updates this model. Not a generic lesson plan — answers from
          your PGN.
        </p>
        <p className="text-xs text-[var(--text-dim)]">
          {dna.games} games in model
          {ratings ? ` · blitz Glicko ${ratings.blitz.rating} (RD ${ratings.blitz.rd})` : ""}
        </p>
      </header>

      {dna.games === 0 && (
        <div className="panel p-6 space-y-3">
          <p className="text-sm text-[var(--text-muted)]">
            No games yet. Import from Chess.com / Lichess or play a bot — DNA stays empty until then.
            We do not invent a personality.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/review" className="btn btn-primary !text-sm">
              Import games
            </Link>
            <Link href="/play" className="btn btn-secondary !text-sm">
              Play
            </Link>
            <Link href="/journey" className="btn btn-ghost !text-sm">
              Open journey
            </Link>
          </div>
        </div>
      )}

      {dna.games > 0 && <NextLoop />}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Est. strength" value={dna.games ? String(dna.estimatedElo) : "—"} />
        <Stat label="Accuracy" value={dna.accuracy ? `${dna.accuracy}%` : "—"} />
        <Stat label="Blunder rate" value={dna.games ? `${dna.blunderRate}%` : "—"} />
        <Stat label="Style" value={dna.style.label} small />
      </div>

      <section className="grid sm:grid-cols-2 gap-3">
        <div className="panel p-4 space-y-2">
          <div className="section-title">By color</div>
          {(["w", "b"] as const).map((c) => (
            <div key={c} className="flex justify-between text-sm">
              <span>{c === "w" ? "White" : "Black"}</span>
              <span className="font-mono text-[var(--text-dim)]">
                {dna.byColor[c].games}g · {dna.byColor[c].score}% · {dna.byColor[c].accuracy || "—"}%
                acc
              </span>
            </div>
          ))}
        </div>
        <div className="panel p-4 space-y-2">
          <div className="section-title">Phase accuracy</div>
          {Object.entries(dna.phase).map(([k, v]) => (
            <div key={k} className="flex justify-between text-sm capitalize">
              <span>{k}</span>
              <span className="font-mono text-emerald-300">{v || "—"}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel p-4 space-y-2">
        <div className="section-title">Skill DNA (0–100, from your games)</div>
        {(
          [
            ["Tactics", Math.max(0, 100 - dna.blunderRate * 4)],
            ["Calculation", dna.phase.middlegame],
            ["Positional", Math.round((dna.phase.opening + dna.phase.endgame) / 2)],
            ["Defense", dna.style.solidity],
            ["Endgame", dna.phase.endgame],
            ["Opening prep", dna.phase.opening],
            ["Risk", dna.style.risk],
            ["Initiative", dna.style.aggression],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="flex items-center gap-2 text-sm">
            <span className="w-28 text-[var(--text-muted)]">{k}</span>
            <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full bg-emerald-500/80" style={{ width: `${Math.min(100, v || 0)}%` }} />
            </div>
            <span className="font-mono text-xs w-8 text-right">{v || "—"}</span>
          </div>
        ))}
        <p className="text-[11px] text-[var(--text-dim)]">
          Compare to last month after you have 10+ dated games. Peer bands use your Glicko, not a
          fake global average.
        </p>
      </section>

      <section className="panel p-5 space-y-3">
        <div className="section-title flex items-center gap-1.5">
          <Target size={12} /> Train today
        </div>
        {dna.trainToday.map((t) => (
          <Link
            key={t.title}
            href={t.href}
            className="flex justify-between gap-3 rounded-xl border border-white/8 px-3 py-2.5 hover:border-emerald-500/30"
          >
            <div>
              <div className="text-sm font-medium">{t.title}</div>
              <p className="text-xs text-[var(--text-muted)]">{t.why}</p>
            </div>
            <span className="text-[11px] text-[var(--text-dim)] shrink-0">{t.minutes}m</span>
          </Link>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Stop doing this</h2>
        <ul className="space-y-2">
          {dna.stopDoing.map((s) => (
            <li key={s} className="panel p-3 text-sm text-[var(--text-muted)]">
              {s}
            </li>
          ))}
        </ul>
      </section>

      {dna.openings.length > 0 && (
        <section className="panel p-4 space-y-2">
          <div className="section-title">Openings that actually work</div>
          {dna.openings.map((o) => (
            <div key={o.name} className="flex justify-between gap-2 text-sm">
              <span>
                {o.name}
                {o.eco ? <span className="text-[var(--text-dim)] font-mono text-xs ml-2">{o.eco}</span> : null}
              </span>
              <span className={cn("font-mono", o.score >= 50 ? "text-emerald-300" : "text-amber-300")}>
                {o.score}% · {o.games}g
              </span>
            </div>
          ))}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">The questions</h2>
        {dna.answers.map((a) => (
          <details key={a.q} className="panel p-4">
            <summary className="font-medium cursor-pointer">{a.q}</summary>
            <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">{a.a}</p>
          </details>
        ))}
      </section>

      <div className="flex flex-wrap gap-2">
        <Link href="/journey" className="btn btn-primary !text-sm">
          Journey
        </Link>
        <Link href="/supercoach" className="btn btn-secondary !text-sm">
          Supercoach
        </Link>
        <Link href="/scout" className="btn btn-secondary !text-sm">
          <Crosshair size={14} /> Scout / Twin
        </Link>
        <Link href="/intelligence/engine" className="btn btn-ghost !text-sm">
          How the engine thinks
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="panel p-3 text-center">
      <div className="text-[10px] uppercase text-[var(--text-dim)]">{label}</div>
      <div className={`font-semibold ${small ? "text-sm mt-1" : "font-mono text-xl text-emerald-300"}`}>
        {value}
      </div>
    </div>
  );
}
