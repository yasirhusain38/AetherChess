"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Trophy, Users, Zap } from "lucide-react";
import { getRatings } from "@/lib/chess/rating";
import { useSettings } from "@/lib/hooks/useSettings";
import { cn, formatRating } from "@/lib/utils";
import { lsGet, lsSet } from "@/lib/storage/scope";

type Standing = {
  id: string;
  name: string;
  rating: number;
  score: number;
  games: number;
  streak: number;
};

type Arena = {
  id: string;
  name: string;
  timeControl: string;
  durationMin: number;
  startsAt: number;
  endsAt: number;
  status: "open" | "live" | "finished";
  playerCount: number;
  standings: Standing[];
};

export default function ArenaPage() {
  const { settings } = useSettings();
  const [arenas, setArenas] = useState<Arena[]>([]);
  const [joined, setJoined] = useState<Record<string, string>>({}); // arenaId -> playerId
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/arena", { cache: "no-store" });
      const d = await r.json();
      setArenas(d.arenas || []);
    } catch {
      /* */
    }
  }, []);

  useEffect(() => {
    void load();
    const t = window.setInterval(load, 8000);
    return () => window.clearInterval(t);
  }, [load]);

  useEffect(() => {
    try {
      const raw = lsGet("aether.arena.joined");
      if (raw) setJoined(JSON.parse(raw));
    } catch {
      /* */
    }
  }, []);

  const join = async (arenaId: string) => {
    setBusy(true);
    setMsg(null);
    try {
      const rating = getRatings().blitz.rating;
      const r = await fetch("/api/arena", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "join",
          arenaId,
          name: settings.displayName || "Player",
          rating,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Join failed");
      const next = { ...joined, [arenaId]: d.playerId as string };
      setJoined(next);
      lsSet("aether.arena.joined", JSON.stringify(next));
      setMsg(`Joined ${d.arena.name}`);
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const report = async (arenaId: string, result: "win" | "draw" | "loss") => {
    const playerId = joined[arenaId];
    if (!playerId) return;
    setBusy(true);
    try {
      await fetch("/api/arena", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "report", arenaId, playerId, result }),
      });
      setMsg(`Reported ${result} — standings updated`);
      await load();
    } catch {
      setMsg("Report failed");
    } finally {
      setBusy(false);
    }
  };

  const fmtLeft = (endsAt: number) => {
    const s = Math.max(0, Math.floor((endsAt - Date.now()) / 1000));
    const m = Math.floor(s / 60);
    return `${m}m ${s % 60}s`;
  };

  return (
    <div className="space-y-6 page-enter max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="section-title">Events</div>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
            <Trophy className="text-amber-400" />
            Live Arenas
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Join an arena, play rated-style games (bot or live), report results, climb the board.
            Win streaks grant bonus points.
          </p>
        </div>
        <Link href="/tournaments" className="btn btn-secondary !text-sm">
          Bot gauntlet
        </Link>
      </div>

      {msg && <p className="text-sm text-amber-300">{msg}</p>}

      {arenas.length === 0 && (
        <div className="panel p-6 space-y-3 text-center">
          <p className="text-sm text-[var(--text-muted)]">
            No arenas listed yet — the schedule may still be starting, or the arena service is
            offline.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/play/live" className="btn btn-primary !text-sm">
              Play live instead
            </Link>
            <Link href="/tournaments" className="btn btn-secondary !text-sm">
              Bot gauntlet
            </Link>
            <button type="button" className="btn btn-ghost !text-sm" onClick={() => void load()}>
              Retry
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {arenas.map((a) => {
          const mine = joined[a.id];
          return (
            <div key={a.id} className="panel p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-lg">{a.name}</h2>
                    <span
                      className={cn(
                        "chip !cursor-default !py-0.5 text-[10px]",
                        a.status === "live" && "border-rose-400/40 text-rose-300",
                        a.status === "open" && "border-emerald-400/40 text-emerald-300",
                      )}
                    >
                      {a.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-dim)] mt-1">
                    {a.timeControl} · {a.durationMin} min ·{" "}
                    <Users size={11} className="inline" /> {a.playerCount} players
                    {a.status === "live" && ` · ends in ${fmtLeft(a.endsAt)}`}
                  </p>
                </div>
                {!mine ? (
                  <button
                    type="button"
                    className="btn btn-primary !text-sm"
                    disabled={busy || a.status === "finished"}
                    onClick={() => void join(a.id)}
                  >
                    Join arena
                  </button>
                ) : (
                  <span className="text-xs text-emerald-400 font-medium">Joined ✓</span>
                )}
              </div>

              {mine && a.status === "live" && (
                <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3 space-y-2">
                  <div className="text-xs text-[var(--text-muted)]">
                    Play games, then report your result to score points (2 win / 1 draw).
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link href="/play/live" className="btn btn-secondary !text-xs !py-1.5">
                      <Zap size={12} /> Play live
                    </Link>
                    <Link href="/play" className="btn btn-ghost !text-xs !py-1.5">
                      vs Bot
                    </Link>
                    <button
                      type="button"
                      className="btn btn-primary !text-xs !py-1.5"
                      disabled={busy}
                      onClick={() => void report(a.id, "win")}
                    >
                      Report win
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary !text-xs !py-1.5"
                      disabled={busy}
                      onClick={() => void report(a.id, "draw")}
                    >
                      Draw
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost !text-xs !py-1.5"
                      disabled={busy}
                      onClick={() => void report(a.id, "loss")}
                    >
                      Loss
                    </button>
                  </div>
                </div>
              )}

              <div>
                <div className="section-title mb-2">Standings</div>
                {a.standings.length === 0 && (
                  <p className="text-xs text-[var(--text-dim)]">No players yet — be first.</p>
                )}
                <ol className="space-y-1">
                  {a.standings.map((s, i) => (
                    <li
                      key={s.id}
                      className={cn(
                        "flex items-center justify-between text-sm rounded-lg px-2 py-1.5",
                        joined[a.id] === s.id && "bg-emerald-500/10",
                      )}
                    >
                      <span>
                        <span className="text-[var(--text-dim)] font-mono w-5 inline-block">
                          {i + 1}.
                        </span>{" "}
                        {s.name}{" "}
                        <span className="text-[10px] text-[var(--text-dim)]">
                          ({formatRating(s.rating)})
                        </span>
                        {s.streak >= 3 && (
                          <span className="text-[10px] text-orange-400 ml-1">🔥{s.streak}</span>
                        )}
                      </span>
                      <span className="font-mono text-amber-300">
                        {s.score} pts · {s.games}g
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
