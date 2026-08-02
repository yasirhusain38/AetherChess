"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Medal, Swords, Crosshair, Flame, User } from "lucide-react";
import { getRatings, type TcCategory } from "@/lib/chess/rating";
import { loadEngagement } from "@/lib/engagement";
import { getStats, listGames } from "@/lib/storage";
import { useSettings } from "@/lib/hooks/useSettings";
import { useStorageEpoch } from "@/lib/hooks/useClientStorage";
import { formatRating } from "@/lib/utils";

const CATS: TcCategory[] = ["bullet", "blitz", "rapid", "classical"];

export default function ProfilePage() {
  const { settings } = useSettings();
  const epoch = useStorageEpoch();

  const data = useMemo(() => {
    void epoch;
    if (typeof window === "undefined") {
      return {
        ratings: getRatings(),
        eng: loadEngagement(),
        stats: getStats(),
        games: [] as ReturnType<typeof listGames>,
      };
    }
    return {
      ratings: getRatings(),
      eng: loadEngagement(),
      stats: getStats(),
      games: listGames().slice(0, 12),
    };
  }, [epoch]);

  const name = settings.displayName || "Player";
  const friendCode =
    typeof window !== "undefined" ? localStorage.getItem("aether.friendCode") || "—" : "—";

  return (
    <div className="space-y-6 page-enter max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="section-title">Identity</div>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
            <User className="text-emerald-400" />
            {name}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Local profile · friend code{" "}
            <span className="font-mono text-amber-300">{friendCode}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/leaderboard" className="btn btn-secondary !text-sm">
            <Medal size={14} /> Ladder
          </Link>
          <Link href="/settings" className="btn btn-ghost !text-sm">
            Settings
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="XP" value={String(data.eng.xp)} />
        <Stat label="Level" value={String(data.eng.level)} />
        <Stat
          label="Streak"
          value={String(data.eng.streak)}
          icon={<Flame size={12} className="text-orange-400" />}
        />
        <Stat label="Best streak" value={String(data.eng.bestStreak)} />
      </div>

      <div className="panel p-5 space-y-3">
        <div className="section-title">Ratings (Glicko-lite)</div>
        <div className="grid sm:grid-cols-4 gap-2">
          {CATS.map((c) => {
            const r = data.ratings[c];
            return (
              <div key={c} className="glass rounded-xl p-3 text-center">
                <div className="text-[10px] uppercase text-[var(--text-dim)]">{c}</div>
                <div className="text-xl font-mono font-semibold text-emerald-300">
                  {formatRating(r.rating)}
                </div>
                <div className="text-[10px] text-[var(--text-dim)]">
                  peak {formatRating(r.peak)} · {r.games}g
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel p-5 space-y-3">
        <div className="section-title">Career stats</div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
          <Stat label="Games" value={String(data.stats.gamesPlayed)} small />
          <Stat label="Wins" value={String(data.stats.wins)} small />
          <Stat label="Losses" value={String(data.stats.losses)} small />
          <Stat label="Draws" value={String(data.stats.draws)} small />
          <Stat label="Puzzles" value={String(data.stats.puzzlesSolved)} small />
          <Stat label="Scouts" value={String(data.stats.scoutReports)} small />
        </div>
      </div>

      <div className="panel p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="section-title">Recent games</div>
          <Link href="/play" className="text-xs text-amber-400 hover:underline flex items-center gap-1">
            <Swords size={12} /> Play
          </Link>
        </div>
        {data.games.length === 0 && (
          <p className="text-sm text-[var(--text-dim)]">No games yet — play a bot or live match.</p>
        )}
        <ul className="space-y-2">
          {data.games.map((g) => (
            <li
              key={g.id}
              className="flex flex-wrap items-center justify-between gap-2 text-sm rounded-xl border border-white/8 px-3 py-2"
            >
              <div>
                <span className="font-medium">
                  {g.white} vs {g.black}
                </span>
                <span className="text-[var(--text-dim)] text-xs ml-2">{g.mode}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-amber-300">{g.result}</span>
                <Link
                  href={`/review?game=${g.id}`}
                  className="text-xs text-emerald-400 hover:underline"
                >
                  Review
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/scout" className="btn btn-secondary !text-sm">
          <Crosshair size={14} /> Scout
        </Link>
        <Link href="/train" className="btn btn-secondary !text-sm">
          Train
        </Link>
        <Link href="/play/live" className="btn btn-primary !text-sm">
          Live multiplayer
        </Link>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  small,
  icon,
}: {
  label: string;
  value: string;
  small?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div className={small ? "glass rounded-xl p-2" : "panel p-3 text-center"}>
      <div className="text-[10px] uppercase text-[var(--text-dim)] flex items-center justify-center gap-1">
        {icon}
        {label}
      </div>
      <div className={`font-mono font-semibold ${small ? "text-lg" : "text-2xl"}`}>{value}</div>
    </div>
  );
}
