"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Brain, CheckCircle2, Flame, Sparkles, Target } from "lucide-react";
import { getCoachPlan } from "@/lib/coach";
import {
  addXp,
  claimQuest,
  getDailyQuests,
  loadEngagement,
} from "@/lib/engagement";
import { GameImportHub } from "@/components/analyze/GameImportHub";
import { emitRewardToast } from "@/components/growth/ToastReward";
import { cn } from "@/lib/utils";

export default function SupercoachPage() {
  const plan = useMemo(() => getCoachPlan(), []);
  const eng = useMemo(() => loadEngagement(), []);
  const [claimed, setClaimed] = useState<Record<string, boolean>>({});
  const [showImport, setShowImport] = useState(false);
  const daily = useMemo(() => getDailyQuests(), []);

  const claim = (id: string, xp: number) => {
    // Training modules grant XP even if daily quest gate doesn't apply
    const r = claimQuest(id) ?? addXp(xp, "Module complete");
    setClaimed((c) => ({ ...c, [id]: true }));
    emitRewardToast({ gain: r.gain, bonus: r.bonus, reason: "Module complete" });
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto page-enter">
      <div className="space-y-3">
        <div className="section-title flex items-center gap-2">
          <Brain size={12} className="text-emerald-400" /> Supercoach
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          AI chess coach from your real games
        </h1>
        <p className="text-[var(--text-muted)] max-w-2xl leading-relaxed">
          Chessigma-style Supercoach: analyze your recent games into a personalized training plan
          with innovative modules — tactics, openings, time pressure, and endgames. Free and
          unlimited.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowImport((v) => !v)}
          >
            <Sparkles size={16} />
            {showImport ? "Hide import" : "Import games to refresh plan"}
          </button>
          <Link href="/train" className="btn btn-secondary">
            Jump to puzzles
          </Link>
        </div>
      </div>

      {showImport && (
        <div className="space-y-2">
          <p className="text-sm text-[var(--text-muted)]">
            Import games to feed the coach — then open any game for a full Sigma→Clown report.
          </p>
          <GameImportHub />
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-3">
        <div className="panel p-4">
          <div className="text-[10px] uppercase text-[var(--text-dim)]">Focus</div>
          <div className="font-semibold mt-1 text-sm">{plan.focus}</div>
        </div>
        <div className="panel p-4">
          <div className="text-[10px] uppercase text-[var(--text-dim)] flex items-center gap-1">
            <Flame size={10} /> Streak
          </div>
          <div className="font-mono text-2xl font-semibold text-amber-400 mt-1">
            {eng.streak || plan.streak}
          </div>
        </div>
        <div className="panel p-4">
          <div className="text-[10px] uppercase text-[var(--text-dim)]">Weekly minutes</div>
          <div className="font-mono text-2xl font-semibold mt-1">
            {plan.weeklyDoneMinutes}
            <span className="text-sm text-[var(--text-dim)]">/{plan.weeklyGoalMinutes}</span>
          </div>
          <div className="progress-bar mt-2">
            <span
              style={{
                width: `${Math.min(100, Math.round((plan.weeklyDoneMinutes / plan.weeklyGoalMinutes) * 100))}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Target size={18} className="text-emerald-400" /> Training modules
        </h2>
        <div className="grid gap-3">
          {plan.quests.map((q) => {
            const done = claimed[q.id];
            return (
              <div
                key={q.id}
                className={cn(
                  "panel p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 justify-between",
                  done && "opacity-70",
                )}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip !cursor-default !py-0.5 text-[10px]">{q.tag}</span>
                    <span className="text-xs text-[var(--text-dim)]">{q.minutes} min · +{q.xp} XP</span>
                  </div>
                  <div className="font-semibold">{q.title}</div>
                  <p className="text-sm text-[var(--text-muted)]">{q.detail}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link href={q.href} className="btn btn-secondary !text-sm">
                    Start
                  </Link>
                  <button
                    type="button"
                    className="btn btn-primary !text-sm"
                    disabled={done}
                    onClick={() => claim(q.id, q.xp)}
                  >
                    {done ? (
                      <>
                        <CheckCircle2 size={14} /> Done
                      </>
                    ) : (
                      "Claim"
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel p-5 space-y-3">
        <h2 className="font-semibold">Detected weaknesses</h2>
        <ul className="space-y-2">
          {plan.weaknesses.map((w) => (
            <li key={w} className="text-sm text-[var(--text-muted)] flex gap-2">
              <span className="text-amber-400">•</span> {w}
            </li>
          ))}
        </ul>
      </div>

      {daily.length > 0 && (
        <div className="panel p-5 space-y-2">
          <div className="section-title">Daily quests</div>
          {daily.map((q) => (
            <div key={q.id} className="text-sm text-[var(--text-muted)]">
              {q.title}{" "}
              <span className="text-[var(--text-dim)]">· +{q.xp} XP</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
