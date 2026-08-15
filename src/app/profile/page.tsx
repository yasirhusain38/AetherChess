"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Medal, Swords, Crosshair, Flame, User } from "lucide-react";
import { getRatings, type TcCategory } from "@/lib/chess/rating";
import { loadEngagement } from "@/lib/engagement";
import { getStats, listGames } from "@/lib/storage";
import { useSettings } from "@/lib/hooks/useSettings";
import { useStorageEpoch } from "@/lib/hooks/useClientStorage";
import { formatRating } from "@/lib/utils";
import { loadPuzzleRating } from "@/lib/personal/mistakePuzzles";
import { RatingHistoryChart } from "@/components/profile/RatingHistoryChart";
import { cn } from "@/lib/utils";
import { lsGet, lsSet } from "@/lib/storage/scope";
import { NextLoop } from "@/components/journey/NextLoop";

const CATS: TcCategory[] = [
  "bullet",
  "blitz",
  "rapid",
  "classical",
  "daily",
  "tactics",
  "calculation",
  "endgame",
];

export default function ProfilePage() {
  const { settings } = useSettings();
  const epoch = useStorageEpoch();
  const [chartCat, setChartCat] = useState<TcCategory | "puzzles" | "all">("all");
  const [pubMsg, setPubMsg] = useState<string | null>(null);
  const [pubBusy, setPubBusy] = useState(false);
  const [publicSlug, setPublicSlug] = useState<string | null>(null);

  useEffect(() => {
    setPublicSlug(lsGet("aether.publicSlug"));
  }, []);

  const publishPublic = async () => {
    setPubBusy(true);
    setPubMsg(null);
    try {
      const r = await fetch("/api/social/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          ratings: {
            bullet: data.ratings.bullet.rating,
            blitz: data.ratings.blitz.rating,
            rapid: data.ratings.rapid.rating,
            classical: data.ratings.classical.rating,
            daily: data.ratings.daily.rating,
            puzzles: data.puzzle.rating,
          },
          games: data.games.slice(0, 12).map((g) => ({
            white: g.white,
            black: g.black,
            result: g.result,
            pgn: g.pgn,
            timeControl: g.timeControl,
            createdAt: g.createdAt,
          })),
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Publish failed");
      if (d.profile?.slug) {
        lsSet("aether.publicSlug", d.profile.slug);
        setPublicSlug(d.profile.slug);
      }
      setPubMsg(`Public page: ${d.url}`);
    } catch (e) {
      setPubMsg(e instanceof Error ? e.message : "Failed");
    } finally {
      setPubBusy(false);
    }
  };

  const data = useMemo(() => {
    void epoch;
    if (typeof window === "undefined") {
      return {
        ratings: getRatings(),
        eng: loadEngagement(),
        stats: getStats(),
        games: [] as ReturnType<typeof listGames>,
        puzzle: loadPuzzleRating(),
      };
    }
    return {
      ratings: getRatings(),
      eng: loadEngagement(),
      stats: getStats(),
      games: listGames().slice(0, 12),
      puzzle: loadPuzzleRating(),
    };
  }, [epoch]);

  const name = settings.displayName || "Player";
  const friendCode =
    typeof window !== "undefined" ? lsGet("aether.friendCode") || "—" : "—";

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
          <Link href="/journey" className="btn btn-secondary !text-sm">
            Journey
          </Link>
          <Link href="/leaderboard" className="btn btn-secondary !text-sm">
            <Medal size={14} /> Ladder
          </Link>
          <Link href="/settings" className="btn btn-ghost !text-sm">
            Settings
          </Link>
          <button
            type="button"
            className="btn btn-primary !text-sm"
            disabled={pubBusy}
            onClick={() => void publishPublic()}
          >
            Publish public profile
          </button>
        </div>
      </div>
      {(pubMsg || publicSlug) && (
        <p className="text-sm text-amber-300">
          {pubMsg?.startsWith("Public") ? (
            <Link href={pubMsg.replace("Public page: ", "")} className="underline">
              {pubMsg}
            </Link>
          ) : pubMsg ? (
            pubMsg
          ) : publicSlug ? (
            <Link href={`/u/${publicSlug}`} className="underline">
              Public page: /u/{publicSlug}
            </Link>
          ) : null}
        </p>
      )}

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

      <NextLoop />

      <div className="panel p-5 space-y-3">
        <div className="section-title">Ratings (Glicko-lite)</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {CATS.map((c) => {
            const r = data.ratings[c];
            return (
              <button
                key={c}
                type="button"
                className={cn(
                  "glass rounded-xl p-3 text-center",
                  chartCat === c && "ring-1 ring-emerald-400/50",
                )}
                onClick={() => setChartCat(c)}
              >
                <div className="text-[10px] uppercase text-[var(--text-dim)]">{c}</div>
                <div className="text-xl font-mono font-semibold text-emerald-300">
                  {formatRating(r.rating)}
                </div>
                <div className="text-[10px] text-[var(--text-dim)]">
                  peak {formatRating(r.peak)} · {r.games}g
                </div>
              </button>
            );
          })}
          <button
            type="button"
            className={cn(
              "glass rounded-xl p-3 text-center",
              chartCat === "puzzles" && "ring-1 ring-emerald-400/50",
            )}
            onClick={() => setChartCat("puzzles")}
          >
            <div className="text-[10px] uppercase text-[var(--text-dim)]">puzzles</div>
            <div className="text-xl font-mono font-semibold text-emerald-300">
              {formatRating(data.puzzle.rating)}
            </div>
            <div className="text-[10px] text-[var(--text-dim)]">{data.puzzle.games}g</div>
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          <button
            type="button"
            className={cn("chip !text-xs", chartCat === "all" && "chip-active")}
            onClick={() => setChartCat("all")}
          >
            All formats
          </button>
        </div>
        <RatingHistoryChart bag={data.ratings} puzzle={data.puzzle} active={chartCat} />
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
