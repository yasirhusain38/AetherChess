"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, AlertTriangle, BookOpen, Target } from "lucide-react";
import {
  buildWeaknessDashboard,
  type WeaknessDashboard as Dash,
} from "@/lib/personal/weaknessDashboard";
import { cn } from "@/lib/utils";

export function WeaknessDashboardPanel() {
  const [dash, setDash] = useState<Dash | null>(null);

  useEffect(() => {
    try {
      setDash(buildWeaknessDashboard());
    } catch {
      setDash(null);
    }
  }, []);

  if (!dash || dash.gamesAnalyzed === 0) {
    return (
      <div className="panel p-5 space-y-3">
        <div className="section-title flex items-center gap-2">
          <Activity size={12} /> Weakness dashboard
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          Import or play games and run reviews — accuracy by phase, openings, and blunder
          patterns will appear here automatically.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/review" className="btn btn-primary !text-xs">
            Review a game
          </Link>
          <Link href="/play" className="btn btn-secondary !text-xs">
            Play
          </Link>
        </div>
      </div>
    );
  }

  const trend = dash.accuracyTrend.slice(-20);
  const minA = Math.min(...trend.map((t) => t.you ?? 50), 50);
  const maxA = Math.max(...trend.map((t) => t.you ?? 50), 90);

  return (
    <div className="panel p-5 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <div className="section-title flex items-center gap-2">
            <Activity size={12} /> Weakness dashboard
          </div>
          <p className="text-xs text-[var(--text-dim)] mt-1">
            Live from {dash.gamesAnalyzed} local games · updates on every save
          </p>
        </div>
        <span className="chip !cursor-default !text-xs">
          Blunder rate {dash.blunderRate}%
        </span>
      </div>

      {/* Accuracy trend */}
      <div>
        <div className="text-[10px] uppercase tracking-wider text-[var(--text-dim)] mb-2">
          Accuracy trend (you)
        </div>
        <div className="flex items-end gap-1 h-16">
          {trend.map((t, i) => {
            const v = t.you ?? 0;
            const h = 8 + ((v - minA) / Math.max(1, maxA - minA)) * 48;
            return (
              <div
                key={i}
                className="flex-1 min-w-[4px] rounded-t bg-emerald-500/80"
                style={{ height: h }}
                title={`${v.toFixed(0)}%`}
              />
            );
          })}
        </div>
      </div>

      {/* Phase */}
      <div className="grid sm:grid-cols-3 gap-2">
        {(
          [
            ["Opening", dash.phase.opening],
            ["Middlegame", dash.phase.middlegame],
            ["Endgame", dash.phase.endgame],
          ] as const
        ).map(([label, v]) => (
          <div key={label} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div className="text-[10px] uppercase text-[var(--text-dim)]">{label}</div>
            <div className="text-2xl font-mono font-semibold text-white">{v || "—"}</div>
            <div className="h-1.5 rounded-full bg-white/10 mt-2 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{ width: `${Math.min(100, v)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Weaknesses */}
      <div>
        <div className="text-[10px] uppercase tracking-wider text-[var(--text-dim)] mb-2 flex items-center gap-1">
          <AlertTriangle size={11} /> Top weaknesses
        </div>
        <ul className="space-y-2">
          {dash.topWeaknesses.map((w) => (
            <li
              key={w.label}
              className="rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2"
            >
              <div className="flex justify-between text-sm">
                <span className="font-medium">{w.label}</span>
                <span className="font-mono text-[var(--text-dim)]">×{w.count}</span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{w.tip}</p>
            </li>
          ))}
          {!dash.topWeaknesses.length && (
            <p className="text-xs text-[var(--text-dim)]">Clean sample — keep reviewing.</p>
          )}
        </ul>
      </div>

      {/* Openings */}
      <div>
        <div className="text-[10px] uppercase tracking-wider text-[var(--text-dim)] mb-2 flex items-center gap-1">
          <BookOpen size={11} /> By opening
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[var(--text-dim)] text-left">
                <th className="py-1 font-medium">Opening</th>
                <th className="py-1 font-medium">G</th>
                <th className="py-1 font-medium">W-D-L</th>
                <th className="py-1 font-medium">Acc</th>
              </tr>
            </thead>
            <tbody>
              {dash.openings.slice(0, 8).map((o) => (
                <tr key={o.name} className="border-t border-white/5">
                  <td className="py-1.5 pr-2 truncate max-w-[10rem]" title={o.name}>
                    {o.eco ? `${o.eco} ` : ""}
                    {o.name}
                  </td>
                  <td className="py-1.5 font-mono">{o.games}</td>
                  <td className="py-1.5 font-mono text-[var(--text-muted)]">
                    {o.wins}-{o.draws}-{o.losses}
                  </td>
                  <td
                    className={cn(
                      "py-1.5 font-mono",
                      o.accuracySum >= 80
                        ? "text-emerald-300"
                        : o.accuracySum < 65
                          ? "text-amber-300"
                          : "",
                    )}
                  >
                    {o.accuracySum || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/train?mode=mine" className="btn btn-primary !text-xs">
          <Target size={14} /> Practice weaknesses
        </Link>
        <Link href="/explore" className="btn btn-secondary !text-xs">
          Opening explorer
        </Link>
      </div>
    </div>
  );
}
