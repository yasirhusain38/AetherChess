"use client";

import { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { loadEngagement } from "@/lib/engagement";
import { cn } from "@/lib/utils";

const LABELS = ["M", "T", "W", "T", "F", "S", "S"];

function weekKeys(): string[] {
  // Monday-start week (UTC date keys matching engagement)
  const now = new Date();
  const day = now.getUTCDay(); // 0 Sun
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const mon = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + mondayOffset));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(mon);
    d.setUTCDate(mon.getUTCDate() + i);
    return d.toISOString().slice(0, 10);
  });
}

export function StreakDays() {
  const [days, setDays] = useState<string[]>([]);
  const [today, setToday] = useState("");

  useEffect(() => {
    const s = loadEngagement();
    setDays(s.visitDays || []);
    setToday(new Date().toISOString().slice(0, 10));
    const on = () => {
      const e = loadEngagement();
      setDays(e.visitDays || []);
    };
    window.addEventListener("aether-engagement", on);
    return () => window.removeEventListener("aether-engagement", on);
  }, []);

  return (
    <div className="streak-week" aria-label="Weekly streak">
      {weekKeys().map((k, i) => (
        <span
          key={k}
          className={cn(
            "streak-day",
            days.includes(k) && "streak-day-on",
            k === today && "streak-day-today",
          )}
          title={k}
        >
          {LABELS[i]}
        </span>
      ))}
    </div>
  );
}

export function StreakWeek({ compact }: { compact?: boolean }) {
  const [streak, setStreak] = useState(0);
  const [days, setDays] = useState<string[]>([]);
  const [today, setToday] = useState("");

  useEffect(() => {
    const s = loadEngagement();
    setStreak(s.streak);
    setDays(s.visitDays || []);
    setToday(new Date().toISOString().slice(0, 10));
    const on = () => {
      const e = loadEngagement();
      setStreak(e.streak);
      setDays(e.visitDays || []);
    };
    window.addEventListener("aether-engagement", on);
    return () => window.removeEventListener("aether-engagement", on);
  }, []);

  const keys = weekKeys();

  return (
    <div className={cn("flex items-center gap-2", compact && "gap-1.5")}>
      <div className="flex items-center gap-1 text-amber-400 font-semibold text-xs tabular-nums">
        <Flame size={14} className="text-orange-400" />
        <span>{streak}</span>
        {!compact && <span className="text-[var(--text-dim)] font-medium">DAY STREAK</span>}
      </div>
      <div className="streak-week" aria-label="Weekly streak">
        {keys.map((k, i) => (
          <span
            key={k}
            className={cn(
              "streak-day",
              days.includes(k) && "streak-day-on",
              k === today && "streak-day-today",
            )}
            title={k}
          >
            {LABELS[i]}
          </span>
        ))}
      </div>
    </div>
  );
}
