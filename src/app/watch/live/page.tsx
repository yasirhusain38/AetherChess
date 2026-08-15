"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Eye, Radio, Users } from "lucide-react";
import { Chess } from "chess.js";
import { LazyChessBoard as ChessBoard } from "@/components/chess/lazyBoard";
import { useSettings } from "@/lib/hooks/useSettings";
import { cn, formatRating } from "@/lib/utils";

type LiveGame = {
  id: string;
  code: string;
  white: string;
  black: string;
  whiteRating: number;
  blackRating: number;
  timeControl: string;
  fen: string;
  moveCount: number;
  spectators: number;
  rated: boolean;
  lastSan: string | null;
  rev: number;
};

type Room = {
  id: string;
  code: string;
  status: string;
  fen: string;
  pgnMoves: string[];
  white: { name: string; rating: number } | null;
  black: { name: string; rating: number } | null;
  result: string;
  reason: string;
  timeControl: string;
  whiteMs: number;
  blackMs: number;
  rev?: number;
};

export default function WatchLivePage() {
  const { settings } = useSettings();
  const [games, setGames] = useState<LiveGame[]>([]);
  const [room, setRoom] = useState<Room | null>(null);
  const [spectatorId, setSpectatorId] = useState<string | null>(null);
  const [specCount, setSpecCount] = useState(0);
  const [name] = useState(() => settings.displayName || "Spectator");
  const revRef = useRef(0);
  const lastMoveCount = useRef(0);

  const refreshList = useCallback(async () => {
    try {
      const r = await fetch("/api/mp/live", { cache: "no-store" });
      const d = await r.json();
      setGames(d.games || []);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    void refreshList();
    const t = window.setInterval(refreshList, 3000);
    return () => window.clearInterval(t);
  }, [refreshList]);

  // Poll active spectated game with rev short-circuit
  useEffect(() => {
    if (!room?.id) return;
    let cancelled = false;
    const poll = async () => {
      try {
        const qs = new URLSearchParams({
          rev: String(revRef.current),
        });
        if (spectatorId) qs.set("spectatorId", spectatorId);
        const r = await fetch(`/api/mp/rooms/${room.id}?${qs}`, {
          cache: "no-store",
        });
        if (!r.ok || cancelled) return;
        const d = await r.json();
        if (d.spectators != null) setSpecCount(d.spectators);
        if (d.unchanged) {
          // soft clock update only
          setRoom((prev) =>
            prev
              ? {
                  ...prev,
                  whiteMs: d.whiteMs ?? prev.whiteMs,
                  blackMs: d.blackMs ?? prev.blackMs,
                }
              : prev,
          );
          return;
        }
        if (d.room) {
          const next = d.room as Room;
          revRef.current = d.rev ?? next.rev ?? revRef.current;
          if (next.pgnMoves.length > lastMoveCount.current) {
            lastMoveCount.current = next.pgnMoves.length;
          }
          setRoom(next);
        }
      } catch {
        /* ignore */
      }
    };
    const t = window.setInterval(poll, 900);
    void poll();
    return () => {
      cancelled = true;
      window.clearInterval(t);
    };
  }, [room?.id, spectatorId]);

  const watch = async (g: LiveGame) => {
    lastMoveCount.current = g.moveCount;
    revRef.current = g.rev;
    try {
      const r = await fetch(`/api/mp/rooms/${g.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "spectate", name }),
      });
      const d = await r.json();
      if (r.ok) {
        setRoom(d.room);
        setSpectatorId(d.spectatorId);
        setSpecCount(d.room.spectators?.length || 1);
      } else {
        // fall back to read-only poll without registering
        const gr = await fetch(`/api/mp/rooms/${g.id}`);
        const gd = await gr.json();
        if (gr.ok) setRoom(gd.room);
      }
    } catch {
      /* ignore */
    }
  };

  const fmt = (ms: number) => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  };

  const lastMove = (() => {
    if (!room?.pgnMoves.length) return null;
    try {
      const c = new Chess();
      let lm: { from: string; to: string } | null = null;
      for (const san of room.pgnMoves) {
        const m = c.move(san);
        if (m) lm = { from: m.from, to: m.to };
      }
      return lm;
    } catch {
      return null;
    }
  })();

  return (
    <div className="space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="section-title flex items-center gap-2">
            <Radio size={12} className="text-rose-400" /> Live
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
            <Eye className="text-emerald-400" />
            Spectator lounge
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-xl">
            Watch public multiplayer games in real time. Join any board — move updates every ~1s.
          </p>
        </div>
        <Link href="/play/live" className="btn btn-primary !text-sm">
          Play live
        </Link>
      </div>

      {!room ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="section-title">{games.length} live games</div>
            <button type="button" className="btn btn-ghost !text-xs" onClick={() => void refreshList()}>
              Refresh
            </button>
          </div>
          {games.length === 0 && (
            <div className="panel p-8 text-center space-y-3">
              <p className="text-[var(--text-muted)]">
                No public games right now. Create a room and invite a friend — spectators can join
                from here.
              </p>
              <Link href="/play/live" className="btn btn-secondary">
                Start a public game
              </Link>
            </div>
          )}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {games.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => void watch(g)}
                className="panel panel-hover p-4 text-left space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="chip !cursor-default !py-0.5 text-[10px] border-rose-400/30 text-rose-300">
                    LIVE
                  </span>
                  <span className="text-[11px] text-[var(--text-dim)] font-mono">
                    {g.timeControl}
                    {g.rated ? " · rated" : " · casual"}
                  </span>
                </div>
                <div className="text-sm font-medium">
                  {g.white}{" "}
                  <span className="text-[var(--text-dim)] font-normal">
                    ({formatRating(g.whiteRating)})
                  </span>
                </div>
                <div className="text-sm font-medium">
                  {g.black}{" "}
                  <span className="text-[var(--text-dim)] font-normal">
                    ({formatRating(g.blackRating)})
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[var(--text-dim)]">
                  <span>{g.moveCount} moves</span>
                  <span className="flex items-center gap-1">
                    <Users size={12} /> {g.spectators}
                  </span>
                </div>
                {g.lastSan && (
                  <div className="text-xs font-mono text-amber-300/90">Last: {g.lastSan}</div>
                )}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
          <div className="space-y-3 max-w-[min(100%,560px)]">
            <div className="flex items-center justify-between text-sm">
              <span>
                {room.black?.name || "Black"}{" "}
                <span className="text-[var(--text-dim)] font-mono">
                  {formatRating(room.black?.rating || 0)} · {fmt(room.blackMs)}
                </span>
              </span>
              <span className="chip !cursor-default border-rose-400/40 text-rose-300">
                {room.status}
              </span>
            </div>
            <ChessBoard
              fen={room.fen}
              interactive={false}
              lastMove={lastMove}
              boardThemeId={settings.boardTheme}
              showLegalMoves={false}
              showCoordinates={settings.coord}
            />
            <div className="flex items-center justify-between text-sm">
              <span>
                {room.white?.name || "White"}{" "}
                <span className="text-[var(--text-dim)] font-mono">
                  {formatRating(room.white?.rating || 0)} · {fmt(room.whiteMs)}
                </span>
              </span>
              <span className="flex items-center gap-1 text-xs text-[var(--text-dim)]">
                <Users size={14} /> {specCount} watching
              </span>
            </div>
          </div>
          <div className="panel p-4 space-y-3">
            <div className="section-title">Broadcast</div>
            <p className="text-sm text-[var(--text-muted)]">
              {room.timeControl} · code{" "}
              <span className="font-mono text-amber-300">{room.code}</span>
            </p>
            <div className="section-title">Moves</div>
            <div className="font-mono text-xs text-[var(--text-muted)] max-h-56 overflow-y-auto leading-relaxed">
              {room.pgnMoves.join(" ") || "…"}
            </div>
            {room.status === "ended" && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm space-y-2">
                <div className="font-semibold">{room.result}</div>
                <div className="text-xs text-[var(--text-muted)]">{room.reason}</div>
                {room.pgnMoves.length > 0 && (
                  <Link
                    href={`/review?pgn=${encodeURIComponent(
                      room.pgnMoves.join(" ").slice(0, 1800),
                    )}`}
                    className="btn btn-primary !text-xs w-full"
                  >
                    Review this game
                  </Link>
                )}
              </div>
            )}
            <button
              type="button"
              className="btn btn-secondary w-full"
              onClick={() => {
                setRoom(null);
                setSpectatorId(null);
                void refreshList();
              }}
            >
              Back to live list
            </button>
            <Link href={`/play/live?code=${room.code}`} className="btn btn-ghost w-full !text-xs">
              Challenge next game
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
