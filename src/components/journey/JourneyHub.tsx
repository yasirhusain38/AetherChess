"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Brain,
  Crosshair,
  GraduationCap,
  Route,
  Sparkles,
  Swords,
  Trophy,
  Users,
} from "lucide-react";
import { useStorageEpoch } from "@/lib/hooks/useClientStorage";
import { useChessDna } from "@/lib/hooks/useChessDna";
import { getStats, listGames } from "@/lib/storage";
import { recommendToday, type TrainingTask } from "@/lib/training/recommend";
import { listRetryQueue } from "@/lib/training/retryQueue";
import { loadEngagement } from "@/lib/engagement";
import { lsGet } from "@/lib/storage/scope";
import { focusStage, journeyStages, type JourneyStatus } from "@/lib/journey/stages";
import { cn } from "@/lib/utils";

const ICONS = {
  learn: GraduationCap,
  play: Swords,
  analyze: Sparkles,
  improve: GraduationCap,
  compete: Trophy,
  socialize: Users,
  prepare: Crosshair,
  master: Brain,
} as const;

function statusLabel(s: JourneyStatus) {
  if (s === "ready") return "Ready";
  if (s === "active") return "In motion";
  if (s === "needs_data") return "Needs games";
  return "Start";
}

export function JourneyHub() {
  const epoch = useStorageEpoch();
  const { data: session } = useSession();
  const dna = useChessDna(40);
  const [rec, setRec] = useState<TrainingTask | null>(null);

  useEffect(() => {
    if (!dna) return;
    const t = window.setTimeout(() => {
      try {
        setRec(recommendToday()[0] ?? null);
      } catch {
        setRec(null);
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [dna]);

  const model = useMemo(() => {
    void epoch;
    if (typeof window === "undefined") return null;
    const games = listGames();
    const retry = listRetryQueue().filter((r) => !r.solved).length;
    const stats = getStats();
    const eng = loadEngagement();
    let coursesDone = 0;
    try {
      const raw = lsGet("aether.courses.done");
      if (raw) coursesDone = (JSON.parse(raw) as string[]).length;
    } catch {
      coursesDone = 0;
    }
    const stages = journeyStages({
      games: games.length,
      accuracy: dna?.accuracy ?? 0,
      weaknesses: dna?.weaknesses.length ?? 0,
      retryOpen: retry,
      twinSessions: stats.twinSessions,
      scouts: stats.scoutReports,
      coursesDone,
      openingsTracked: dna?.openings.length ?? 0,
      signedIn: Boolean(session?.user?.id),
      xp: eng.xp,
    });
    return {
      games: games.length,
      dna,
      stages,
      focus: focusStage(stages),
      rec,
      xp: eng.xp,
      streak: eng.streak,
    };
  }, [epoch, session?.user?.id, dna, rec]);

  if (!model) {
    return (
      <div className="max-w-4xl mx-auto page-enter">
        <p className="text-sm text-[var(--text-dim)]">Loading your journey…</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 page-enter">
      <header className="space-y-3">
        <div className="section-title flex items-center gap-2">
          <Route size={12} className="text-emerald-400" /> Journey
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          Learn → Play → Analyze → Improve
        </h1>
        <p className="text-[var(--text-muted)] max-w-2xl leading-relaxed">
          Aether is not a move server with a lesson shop bolted on. Every stage reads the same vault
          — your games, your leaks, your Scout reports. We do not invent a personality, a rating, or
          a streak you did not earn.
        </p>
        <p className="text-xs text-[var(--text-dim)]">
          {model.games} game{model.games === 1 ? "" : "s"} in the vault
          {model.dna && model.dna.accuracy > 0 ? ` · ${model.dna.accuracy}% model accuracy` : ""}
          {model.xp > 0 ? ` · ${model.xp} XP earned` : " · 0 XP (nothing gifted)"}
          {model.streak > 0 ? ` · ${model.streak}-day streak` : ""}
        </p>
      </header>

      <div className="panel p-5 space-y-3 glow-ring">
        <div className="section-title">Now</div>
        <p className="text-lg font-semibold">{model.focus.title} — {statusLabel(model.focus.status)}</p>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">{model.focus.evidence}</p>
        <p className="text-sm">{model.focus.next}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Link href={model.focus.href} className="btn btn-primary !text-sm">
            Continue {model.focus.title}
          </Link>
          {model.rec && (
            <Link href={model.rec.href} className="btn btn-secondary !text-sm">
              Today: {model.rec.title}
            </Link>
          )}
        </div>
      </div>

      <ol className="grid sm:grid-cols-2 gap-3">
        {model.stages.map((s) => {
          const Icon = ICONS[s.id];
          return (
            <li key={s.id}>
              <Link
                href={s.href}
                className={cn(
                  "panel panel-hover p-5 space-y-2 block h-full",
                  s.id === model.focus.id && "border-emerald-500/35",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-[var(--text-dim)]">
                    {String(s.n).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "text-[10px] uppercase tracking-wider rounded-full px-2 py-0.5 border",
                      s.status === "ready"
                        ? "border-emerald-500/40 text-emerald-300"
                        : s.status === "needs_data"
                          ? "border-white/10 text-[var(--text-dim)]"
                          : s.status === "active"
                            ? "border-amber-500/30 text-amber-200"
                            : "border-white/10 text-[var(--text-muted)]",
                    )}
                  >
                    {statusLabel(s.status)}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-semibold">
                  <Icon size={16} className="text-emerald-400 shrink-0" />
                  {s.title}
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{s.promise}</p>
                <p className="text-[11px] text-[var(--text-dim)] leading-relaxed">{s.evidence}</p>
              </Link>
            </li>
          );
        })}
      </ol>

      <p className="text-[11px] text-[var(--text-dim)] text-center max-w-lg mx-auto">
        “I don&apos;t just play chess on Aether. Aether understands my chess.” — that sentence is
        only true after this loop has real games in it.
      </p>
    </div>
  );
}
