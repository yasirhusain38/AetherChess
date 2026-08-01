"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Copy, Flag, Swords, Users, Wifi } from "lucide-react";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { useSettings } from "@/lib/hooks/useSettings";
import { getRatings } from "@/lib/chess/rating";
import { soundFromSan, playSound } from "@/lib/chess/sound";
import { cn, formatRating } from "@/lib/utils";

type Room = {
  id: string;
  code: string;
  status: "waiting" | "playing" | "ended";
  fen: string;
  pgnMoves: string[];
  white: { id: string; name: string; rating: number } | null;
  black: { id: string; name: string; rating: number } | null;
  turn: "w" | "b";
  result: string;
  reason: string;
  timeControl: string;
  whiteMs: number;
  blackMs: number;
};

type OpenRoom = {
  id: string;
  code: string;
  host: string;
  timeControl: string;
  rating: number;
};

export default function LivePlayPage() {
  const { settings } = useSettings();
  const [name, setName] = useState(settings.displayName || "Player");
  const [code, setCode] = useState("");
  const [room, setRoom] = useState<Room | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openRooms, setOpenRooms] = useState<OpenRoom[]>([]);
  const [busy, setBusy] = useState(false);
  const lastMoveCount = useRef(0);

  const myColor = useMemo(() => {
    if (!room || !playerId) return null;
    if (room.white?.id === playerId) return "w" as const;
    if (room.black?.id === playerId) return "b" as const;
    return null;
  }, [room, playerId]);

  const orientation = myColor === "b" ? "black" : "white";

  const refreshOpen = useCallback(async () => {
    try {
      const r = await fetch("/api/mp/rooms");
      const d = await r.json();
      setOpenRooms(d.rooms || []);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    refreshOpen();
    const t = window.setInterval(refreshOpen, 4000);
    return () => window.clearInterval(t);
  }, [refreshOpen]);

  // Poll room state
  useEffect(() => {
    if (!room?.id) return;
    const poll = async () => {
      try {
        const r = await fetch(`/api/mp/rooms/${room.id}`);
        if (!r.ok) return;
        const d = await r.json();
        const next = d.room as Room;
        if (next.pgnMoves.length > lastMoveCount.current) {
          const san = next.pgnMoves[next.pgnMoves.length - 1];
          soundFromSan(san, settings.sound);
          lastMoveCount.current = next.pgnMoves.length;
        }
        if (next.status === "ended" && room.status !== "ended") {
          playSound("gameEnd", settings.sound);
        }
        setRoom(next);
      } catch {
        /* ignore */
      }
    };
    const t = window.setInterval(poll, 700);
    return () => window.clearInterval(t);
  }, [room?.id, room?.status, settings.sound]);

  const create = async () => {
    setBusy(true);
    setError(null);
    try {
      const rating = getRatings().blitz.rating;
      const r = await fetch("/api/mp/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          rating,
          timeControl: "5+0",
          baseMs: 300_000,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Create failed");
      setRoom(d.room);
      setPlayerId(d.playerId);
      lastMoveCount.current = 0;
      localStorage.setItem("aether.mp.playerId", d.playerId);
      localStorage.setItem("aether.mp.roomId", d.room.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const join = async (joinCode?: string) => {
    setBusy(true);
    setError(null);
    try {
      const rating = getRatings().blitz.rating;
      const r = await fetch("/api/mp/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: (joinCode || code).trim(),
          name,
          rating,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Join failed");
      setRoom(d.room);
      setPlayerId(d.playerId);
      lastMoveCount.current = d.room.pgnMoves?.length || 0;
      localStorage.setItem("aether.mp.playerId", d.playerId);
      localStorage.setItem("aether.mp.roomId", d.room.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    if (!room || !playerId || room.status !== "playing") return false;
    if (myColor && room.turn !== myColor) return false;
    void (async () => {
      const r = await fetch(`/api/mp/rooms/${room.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "move",
          playerId,
          from: m.from,
          to: m.to,
          promotion: m.promotion,
        }),
      });
      const d = await r.json();
      if (r.ok) setRoom(d.room);
      else setError(d.error || "Move failed");
    })();
    return true;
  };

  const resign = async () => {
    if (!room || !playerId) return;
    const r = await fetch(`/api/mp/rooms/${room.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resign", playerId }),
    });
    const d = await r.json();
    if (r.ok) setRoom(d.room);
  };

  const copyInvite = () => {
    if (!room) return;
    const url = `${window.location.origin}/play/live?code=${room.code}`;
    void navigator.clipboard.writeText(
      `Play me on Aether! Code ${room.code} — ${url}`,
    );
  };

  const fmt = (ms: number) => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  };

  // Deep link join
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get("code");
    if (c) setCode(c);
  }, []);

  const lastMove =
    room && room.pgnMoves.length
      ? null // board uses fen only; optional last-move parse skipped for simplicity
      : null;

  return (
    <div className="fade-up space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="section-title">Live multiplayer</div>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
            <Wifi className="text-emerald-400" size={28} />
            Real-time games
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-xl">
            Create a room, share the code, and play live. Synced every ~700ms — works on serverless
            without a custom WebSocket host.
          </p>
        </div>
        <Link href="/play" className="btn btn-secondary !py-2">
          vs Bots
        </Link>
      </div>

      {!room ? (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="panel p-5 space-y-4">
            <div className="section-title">Your name</div>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={24}
            />
            <button
              type="button"
              className="btn btn-primary w-full"
              disabled={busy}
              onClick={create}
            >
              <Swords size={16} />
              Create room (5+0)
            </button>
            <div className="flex gap-2">
              <input
                className="input font-mono uppercase"
                placeholder="ROOM CODE"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
              <button
                type="button"
                className="btn btn-secondary shrink-0"
                disabled={busy || !code}
                onClick={() => join()}
              >
                Join
              </button>
            </div>
            {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
          </div>

          <div className="panel p-5 space-y-3">
            <div className="section-title flex items-center gap-2">
              <Users size={12} /> Open rooms
            </div>
            {openRooms.length === 0 && (
              <p className="text-sm text-[var(--text-dim)]">
                No open rooms — create one and invite a friend.
              </p>
            )}
            {openRooms.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => join(r.code)}
                className="w-full text-left rounded-xl border border-white/10 px-3 py-2.5 hover:border-emerald-500/40 transition-colors"
              >
                <div className="font-medium text-sm">
                  {r.host} · {r.timeControl}
                </div>
                <div className="text-[11px] text-[var(--text-dim)] font-mono">
                  {r.code} · ~{formatRating(r.rating)}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
          <div className="space-y-3 max-w-[min(100%,560px)]">
            <div className="flex items-center justify-between text-sm">
              <span>
                {room.black?.name || "Waiting…"}{" "}
                <span className="text-[var(--text-dim)] font-mono">
                  {fmt(room.blackMs)}
                </span>
              </span>
              <span
                className={cn(
                  "chip !cursor-default",
                  room.status === "playing" && "border-emerald-500/40 text-emerald-300",
                )}
              >
                {room.status}
              </span>
            </div>
            <ChessBoard
              fen={room.fen}
              orientation={orientation}
              interactive={
                room.status === "playing" && myColor === room.turn && Boolean(playerId)
              }
              lastMove={lastMove}
              onMove={onMove}
              boardThemeId={settings.boardTheme}
              showLegalMoves={settings.showLegalMoves}
              showCoordinates={settings.coord}
            />
            <div className="flex items-center justify-between text-sm">
              <span>
                {room.white?.name || "White"}{" "}
                <span className="text-[var(--text-dim)] font-mono">
                  {fmt(room.whiteMs)}
                </span>
              </span>
              {room.status === "playing" && (
                <button type="button" className="btn btn-danger !py-1.5 !text-xs" onClick={resign}>
                  <Flag size={12} />
                  Resign
                </button>
              )}
            </div>
          </div>

          <div className="panel p-4 space-y-3">
            <div className="section-title">Invite</div>
            <div className="font-mono text-2xl tracking-widest text-amber-300">{room.code}</div>
            <button type="button" className="btn btn-secondary w-full" onClick={copyInvite}>
              <Copy size={14} />
              Copy invite link
            </button>
            <p className="text-xs text-[var(--text-dim)]">
              Share code or link. Opponent joins → clocks start. You are{" "}
              <strong className="text-white">
                {myColor === "w" ? "White" : myColor === "b" ? "Black" : "…"}
              </strong>
              .
            </p>
            <div className="section-title pt-2">Moves</div>
            <div className="font-mono text-xs text-[var(--text-muted)] max-h-48 overflow-y-auto">
              {room.pgnMoves.join(" ") || "Waiting for first move…"}
            </div>
            {room.status === "ended" && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
                <div className="font-semibold">{room.result}</div>
                <div className="text-xs text-[var(--text-muted)]">{room.reason}</div>
                <button
                  type="button"
                  className="btn btn-primary w-full mt-2 !text-xs"
                  onClick={() => {
                    setRoom(null);
                    setPlayerId(null);
                  }}
                >
                  New game
                </button>
              </div>
            )}
            {room.status === "waiting" && (
              <p className="text-sm text-amber-300 animate-pulse-soft">
                Waiting for opponent to join…
              </p>
            )}
            {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
