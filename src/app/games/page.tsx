"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Database, Search } from "lucide-react";
import { listGames, type SavedGame } from "@/lib/storage";
import { useStorageEpoch } from "@/lib/hooks/useClientStorage";
import { useSettings } from "@/lib/hooks/useSettings";
import { cn } from "@/lib/utils";

type Filter = "all" | "win" | "loss" | "draw" | "bot" | "live" | "import";

function classify(g: SavedGame): "win" | "loss" | "draw" | "unknown" {
  if (g.result === "1/2-1/2") return "draw";
  // Heuristic: "You" as white
  const youWhite =
    /you/i.test(g.white) || g.white === "You" || g.mode === "bot" || g.mode === "twin";
  if (g.result === "1-0") return youWhite ? "win" : "loss";
  if (g.result === "0-1") return youWhite ? "loss" : "win";
  return "unknown";
}

export default function GamesDatabasePage() {
  const epoch = useStorageEpoch();
  const { settings } = useSettings();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [pubBusy, setPubBusy] = useState<string | null>(null);
  const [pubMsg, setPubMsg] = useState<string | null>(null);

  const publishGame = async (g: SavedGame) => {
    setPubBusy(g.id);
    setPubMsg(null);
    try {
      const r = await fetch("/api/social/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: settings.displayName || "Player",
          games: [
            {
              white: g.white,
              black: g.black,
              result: g.result,
              pgn: g.pgn,
              timeControl: g.timeControl,
              createdAt: g.createdAt,
            },
          ],
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Publish failed");
      if (d.profile?.slug) localStorage.setItem("aether.publicSlug", d.profile.slug);
      const gid = d.games?.[0]?.id as string | undefined;
      setPubMsg(gid ? `Published /g/${gid}` : `Published profile ${d.url}`);
    } catch (e) {
      setPubMsg(e instanceof Error ? e.message : "Failed");
    } finally {
      setPubBusy(null);
    }
  };

  const games = useMemo(() => {
    void epoch;
    if (typeof window === "undefined") return [] as SavedGame[];
    return listGames();
  }, [epoch]);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return games.filter((g) => {
      if (filter === "bot" && g.mode !== "bot" && g.mode !== "twin") return false;
      if (filter === "import" && g.mode !== "import") return false;
      if (filter === "live" && g.mode === "import") return false;
      if (filter === "win" || filter === "loss" || filter === "draw") {
        if (classify(g) !== filter) return false;
      }
      if (!qq) return true;
      const hay = `${g.white} ${g.black} ${g.result} ${g.mode} ${g.timeControl} ${g.pgn}`.toLowerCase();
      return hay.includes(qq);
    });
  }, [games, q, filter]);

  return (
    <div className="space-y-6 page-enter max-w-3xl">
      <div>
        <div className="section-title">Library</div>
        <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
          <Database className="text-emerald-400" />
          Game database
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Search your local games — open any result in Game Review, or publish a public archive URL.
        </p>
        {pubMsg && (
          <p className="text-sm text-amber-300 mt-2">
            {pubMsg.startsWith("Published /g/") ? (
              <Link href={pubMsg.replace("Published ", "")} className="underline">
                {pubMsg}
              </Link>
            ) : (
              pubMsg
            )}
          </p>
        )}
      </div>

      <div className="panel p-4 space-y-3">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-dim)]"
          />
          <input
            className="input !pl-9"
            placeholder="Search player, result, mode, moves…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["all", "All"],
              ["win", "Wins"],
              ["loss", "Losses"],
              ["draw", "Draws"],
              ["bot", "vs Bot"],
              ["import", "Imported"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={cn("chip !text-xs", filter === id && "chip-active")}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-[var(--text-dim)]">
          {filtered.length} of {games.length} games
        </p>
      </div>

      {filtered.length === 0 && (
        <div className="panel p-8 text-center text-sm text-[var(--text-muted)] space-y-3">
          <p>No games match. Play a bot game or import via Review.</p>
          <div className="flex justify-center gap-2">
            <Link href="/play" className="btn btn-primary !text-sm">
              Play
            </Link>
            <Link href="/review" className="btn btn-secondary !text-sm">
              Import
            </Link>
          </div>
        </div>
      )}

      <ul className="space-y-2">
        {filtered.map((g) => (
          <li
            key={g.id}
            className="panel panel-hover p-3 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="font-medium text-sm truncate">
                {g.white} <span className="text-[var(--text-dim)]">vs</span> {g.black}
              </div>
              <div className="text-[11px] text-[var(--text-dim)]">
                {g.mode} · {g.timeControl} ·{" "}
                {new Date(g.createdAt).toLocaleString()}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono text-amber-300">{g.result}</span>
              <Link href={`/review?game=${g.id}`} className="btn btn-secondary !py-1.5 !text-xs">
                Review
              </Link>
              <button
                type="button"
                className="btn btn-ghost !py-1.5 !text-xs"
                disabled={pubBusy === g.id}
                onClick={() => void publishGame(g)}
              >
                {pubBusy === g.id ? "…" : "Publish"}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
