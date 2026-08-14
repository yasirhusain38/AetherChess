"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Copy, Flag, Loader2, Swords, Users, Wifi, Zap } from "lucide-react";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { LiveScoutBriefing } from "@/components/play/LiveScoutBriefing";
import { useSettings } from "@/lib/hooks/useSettings";
import {
  applyGameResult,
  categoryFromTimeControl,
  getRatings,
} from "@/lib/chess/rating";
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
  rated?: boolean;
  rev?: number;
  spectators?: { id: string }[];
  variant?: string;
};

type OpenRoom = {
  id: string;
  code: string;
  host: string;
  timeControl: string;
  rating: number;
  rated?: boolean;
  variant?: string;
};

const TIME_CONTROLS = [
  { id: "1+0", label: "1+0", cat: "Bullet" },
  { id: "2+1", label: "2+1", cat: "Bullet" },
  { id: "3+0", label: "3+0", cat: "Blitz" },
  { id: "3+2", label: "3+2", cat: "Blitz" },
  { id: "5+0", label: "5+0", cat: "Blitz" },
  { id: "10+0", label: "10+0", cat: "Rapid" },
  { id: "15+10", label: "15+10", cat: "Rapid" },
  { id: "30+0", label: "30+0", cat: "Classical" },
  { id: "60+0", label: "60+0", cat: "Classical" },
  { id: "unlimited", label: "∞ Unlimited", cat: "Casual" },
  { id: "1d", label: "1 day", cat: "Daily" },
  { id: "3d", label: "3 days", cat: "Daily" },
];

const VARIANTS = [
  { id: "standard", label: "Standard" },
  { id: "chess960", label: "Chess960" },
  { id: "crazyhouse", label: "Crazyhouse" },
  { id: "kingofthehill", label: "KOTH" },
] as const;

export default function LivePlayPage() {
  const { settings } = useSettings();
  const [name, setName] = useState(settings.displayName || "Player");
  const [code, setCode] = useState("");
  const [room, setRoom] = useState<Room | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openRooms, setOpenRooms] = useState<OpenRoom[]>([]);
  const [busy, setBusy] = useState(false);
  const [tc, setTc] = useState("5+0");
  const [variant, setVariant] = useState<(typeof VARIANTS)[number]["id"]>("standard");
  const [rated, setRated] = useState(true);
  const [isPublic, setIsPublic] = useState(true);
  const [queueId, setQueueId] = useState<string | null>(null);
  const [queueMsg, setQueueMsg] = useState<string | null>(null);
  const [specCount, setSpecCount] = useState(0);
  const [challengeUrl, setChallengeUrl] = useState<string | null>(null);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const lastMoveCount = useRef(0);
  const revRef = useRef(0);
  const ratedApplied = useRef(false);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);

  const myColor = useMemo(() => {
    if (!room || !playerId) return null;
    if (room.white?.id === playerId) return "w" as const;
    if (room.black?.id === playerId) return "b" as const;
    return null;
  }, [room, playerId]);

  const orientation = myColor === "b" ? "black" : "white";
  const myRating = getRatings()[categoryFromTimeControl(tc)].rating;

  const refreshOpen = useCallback(async () => {
    try {
      const r = await fetch("/api/mp/rooms", { cache: "no-store" });
      const d = await r.json();
      setOpenRooms(d.rooms || []);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    refreshOpen();
    const t = window.setInterval(refreshOpen, 5000);
    return () => window.clearInterval(t);
  }, [refreshOpen]);

  // Poll room with rev optimization
  useEffect(() => {
    if (!room?.id) return;
    const poll = async () => {
      try {
        const r = await fetch(
          `/api/mp/rooms/${room.id}?rev=${revRef.current}`,
          { cache: "no-store" },
        );
        if (!r.ok) return;
        const d = await r.json();
        if (d.spectators != null) setSpecCount(d.spectators);
        if (d.unchanged) {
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
        const next = d.room as Room;
        revRef.current = d.rev ?? next.rev ?? revRef.current;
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
    const t = window.setInterval(poll, 800);
    return () => window.clearInterval(t);
  }, [room?.id, room?.status, settings.sound]);

  // Apply local Glicko-lite when rated game ends
  useEffect(() => {
    if (!room || room.status !== "ended" || !playerId || ratedApplied.current) return;
    if (!room.rated) return;
    const meWhite = room.white?.id === playerId;
    const opp = meWhite ? room.black : room.white;
    if (!opp) return;
    let score: 0 | 0.5 | 1 = 0.5;
    if (room.result === "1-0") score = meWhite ? 1 : 0;
    else if (room.result === "0-1") score = meWhite ? 0 : 1;
    applyGameResult({
      category: categoryFromTimeControl(room.timeControl),
      oppRating: opp.rating,
      score,
      oppName: opp.name,
    });
    ratedApplied.current = true;
  }, [room, playerId]);

  // Matchmaking poll
  useEffect(() => {
    if (!queueId) return;
    const t = window.setInterval(async () => {
      try {
        const r = await fetch("/api/mp/match", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "poll", queueId }),
        });
        const d = await r.json();
        if (d.matched && d.room) {
          setRoom(d.room);
          setPlayerId(d.playerId);
          setQueueId(null);
          setQueueMsg(null);
          lastMoveCount.current = 0;
          revRef.current = d.room.rev || 0;
          ratedApplied.current = false;
          localStorage.setItem("aether.mp.playerId", d.playerId);
          localStorage.setItem("aether.mp.roomId", d.room.id);
        }
      } catch {
        /* ignore */
      }
    }, 1500);
    return () => window.clearInterval(t);
  }, [queueId]);

  const create = async () => {
    setBusy(true);
    setError(null);
    try {
      const rating = getRatings()[categoryFromTimeControl(tc)].rating;
      const r = await fetch("/api/mp/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          rating,
          timeControl: tc,
          rated,
          public: isPublic,
          variant,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Create failed");
      setRoom(d.room);
      setPlayerId(d.playerId);
      lastMoveCount.current = 0;
      revRef.current = d.room.rev || 0;
      ratedApplied.current = false;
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
      const rating = getRatings()[categoryFromTimeControl(tc)].rating;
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
      revRef.current = d.room.rev || 0;
      ratedApplied.current = false;
      localStorage.setItem("aether.mp.playerId", d.playerId);
      localStorage.setItem("aether.mp.roomId", d.room.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const findMatch = async () => {
    setBusy(true);
    setError(null);
    setQueueMsg("Searching for opponent…");
    try {
      const rating = getRatings()[categoryFromTimeControl(tc)].rating;
      const r = await fetch("/api/mp/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "enqueue",
          name,
          rating,
          timeControl: tc,
          rated,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Queue failed");
      if (d.matched && d.room) {
        setRoom(d.room);
        setPlayerId(d.playerId);
        lastMoveCount.current = 0;
        revRef.current = d.room.rev || 0;
        ratedApplied.current = false;
        setQueueMsg(null);
        localStorage.setItem("aether.mp.playerId", d.playerId);
        localStorage.setItem("aether.mp.roomId", d.room.id);
      } else {
        setQueueId(d.queueId);
        setQueueMsg("In queue — waiting for a match…");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
      setQueueMsg(null);
    } finally {
      setBusy(false);
    }
  };

  const cancelQueue = async () => {
    if (!queueId) return;
    await fetch("/api/mp/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel", queueId }),
    });
    setQueueId(null);
    setQueueMsg(null);
  };

  const createChallengeLink = async () => {
    setBusy(true);
    setError(null);
    try {
      const rating = getRatings()[categoryFromTimeControl(tc)].rating;
      const r = await fetch("/api/mp/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          name,
          rating,
          timeControl: tc,
          rated,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Challenge failed");
      const url = `${window.location.origin}${d.url}`;
      setChallengeUrl(url);
      setChallengeId(d.challenge.id);
      await navigator.clipboard.writeText(
        `Challenge me on Aether (${tc}${rated ? " rated" : ""}) — ${url}`,
      );
      setQueueMsg("Challenge link copied — waiting for opponent…");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  // Host: poll challenge until accepted
  useEffect(() => {
    if (!challengeId || room) return;
    const t = window.setInterval(async () => {
      try {
        const r = await fetch(`/api/mp/challenge?id=${challengeId}`);
        const d = await r.json();
        if (d.challenge?.status === "accepted" && d.challenge.roomCode) {
          setRoom({
            id: d.challenge.roomId,
            code: d.challenge.roomCode,
            status: "playing",
            fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
            pgnMoves: [],
            white: { id: d.challenge.hostPlayerId, name, rating: 1200 },
            black: null,
            turn: "w",
            result: "*",
            reason: "",
            timeControl: tc,
            whiteMs: 300_000,
            blackMs: 300_000,
            rated,
            rev: 0,
          });
          // load full room
          const gr = await fetch(`/api/mp/rooms/${d.challenge.roomId}`);
          const gd = await gr.json();
          if (gr.ok && gd.room) {
            setRoom(gd.room);
            setPlayerId(d.challenge.hostPlayerId);
            revRef.current = gd.room.rev || 0;
            localStorage.setItem("aether.mp.playerId", d.challenge.hostPlayerId);
            localStorage.setItem("aether.mp.roomId", gd.room.id);
          }
          setChallengeId(null);
          setQueueMsg(null);
        }
      } catch {
        /* */
      }
    }, 2000);
    return () => window.clearInterval(t);
  }, [challengeId, room, name, tc, rated]);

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
      if (r.ok) {
        setRoom(d.room);
        revRef.current = d.room.rev || revRef.current;
      } else setError(d.error || "Move failed");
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
    if (room?.timeControl === "unlimited") return "∞";
    const s = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get("code");
    if (c) setCode(c);
  }, []);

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
            Matchmaking · live + daily · Chess960 / Crazyhouse / KOTH · rated Glicko.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/play/daily" className="btn btn-secondary !py-2">
            Daily inbox
          </Link>
          <Link href="/watch/live" className="btn btn-secondary !py-2">
            Spectate
          </Link>
          <Link href="/play" className="btn btn-ghost !py-2">
            vs Bots
          </Link>
        </div>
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

            <div>
              <div className="section-title mb-2">Time control</div>
              <div className="flex flex-wrap gap-2">
                {TIME_CONTROLS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={cn("chip", tc === t.id && "chip-active")}
                    onClick={() => setTc(t.id)}
                  >
                    {t.label}
                    <span className="opacity-60 text-[10px] ml-1">{t.cat}</span>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[var(--text-dim)] mt-2">
                Your {categoryFromTimeControl(tc)} rating:{" "}
                <span className="font-mono text-amber-400">{formatRating(myRating)}</span>
              </p>
            </div>

            <div>
              <div className="section-title mb-2">Variant</div>
              <div className="flex flex-wrap gap-2">
                {VARIANTS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    className={cn("chip", variant === v.id && "chip-active")}
                    onClick={() => setVariant(v.id)}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rated}
                  onChange={(e) => setRated(e.target.checked)}
                  className="accent-emerald-500"
                />
                Rated
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="accent-emerald-500"
                />
                Public (spectators OK)
              </label>
            </div>

            <button
              type="button"
              className="btn btn-primary w-full"
              disabled={busy || !!queueId || !!challengeId}
              onClick={() => void findMatch()}
            >
              {queueId ? (
                <>
                  <Loader2 className="animate-spin" size={16} /> Searching…
                </>
              ) : (
                <>
                  <Zap size={16} /> Find match ({tc})
                </>
              )}
            </button>
            <button
              type="button"
              className="btn btn-secondary w-full"
              disabled={busy || !!queueId}
              onClick={() => void createChallengeLink()}
            >
              <Copy size={16} /> Challenge link (friend DM)
            </button>
            {challengeUrl && (
              <p className="text-[11px] text-[var(--text-dim)] break-all">{challengeUrl}</p>
            )}
            {queueId && (
              <button type="button" className="btn btn-ghost w-full" onClick={() => void cancelQueue()}>
                Cancel queue
              </button>
            )}
            {queueMsg && <p className="text-sm text-amber-300 animate-pulse-soft">{queueMsg}</p>}

            <div className="border-t border-white/5 pt-4 space-y-3">
              <button
                type="button"
                className="btn btn-secondary w-full"
                disabled={busy}
                onClick={() => void create()}
              >
                <Swords size={16} />
                Create private room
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
                  onClick={() => void join()}
                >
                  Join
                </button>
              </div>
            </div>
            {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
          </div>

          <div className="panel p-5 space-y-3">
            <div className="section-title flex items-center gap-2">
              <Users size={12} /> Seek graph
            </div>
            <div className="relative h-36 rounded-xl border border-white/10 bg-white/[0.03] overflow-hidden">
              <span className="absolute left-2 top-1 text-[9px] uppercase text-[var(--text-dim)]">
                higher rated
              </span>
              <span className="absolute left-2 bottom-1 text-[9px] uppercase text-[var(--text-dim)]">
                lower rated
              </span>
              {openRooms.map((r, i) => {
                const y = Math.min(86, Math.max(8, 100 - (r.rating - 800) / 18));
                const x = 8 + (i % 8) * 11;
                return (
                  <button
                    key={r.id}
                    type="button"
                    title={`${r.host} ${r.timeControl} ${r.rating}`}
                    onClick={() => void join(r.code)}
                    className="absolute h-6 px-1.5 rounded-md bg-emerald-500/30 text-[10px] font-mono hover:bg-emerald-400/50"
                    style={{ left: `${x}%`, top: `${y}%` }}
                  >
                    {r.timeControl}
                  </button>
                );
              })}
              {openRooms.length === 0 && (
                <p className="absolute inset-0 grid place-items-center text-xs text-[var(--text-dim)]">
                  Empty board — create a seek
                </p>
              )}
            </div>
            <div className="section-title flex items-center gap-2">
              Open rooms
            </div>
            {openRooms.length === 0 && (
              <p className="text-sm text-[var(--text-dim)]">
                No open rooms — create one or use Find match.
              </p>
            )}
            {openRooms.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => void join(r.code)}
                className="w-full text-left rounded-xl border border-white/10 px-3 py-2.5 hover:border-emerald-500/40 transition-colors"
              >
                <div className="font-medium text-sm">
                  {r.host} · {r.timeControl}
                  {r.rated === false ? " · casual" : " · rated"}
                </div>
                <div className="text-[11px] text-[var(--text-dim)] font-mono">
                  {r.code} · ~{formatRating(r.rating)}
                </div>
              </button>
            ))}
            <Link href="/watch/live" className="text-xs text-amber-400 hover:underline block pt-2">
              Browse live games as spectator →
            </Link>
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
              lastMove={null}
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
                <button type="button" className="btn btn-danger !py-1.5 !text-xs" onClick={() => void resign()}>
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
              {room.timeControl}
              {room.rated ? " · rated" : " · casual"}
              {room.variant && room.variant !== "standard" ? ` · ${room.variant}` : ""} · You are{" "}
              <strong className="text-white">
                {myColor === "w" ? "White" : myColor === "b" ? "Black" : "…"}
              </strong>
            </p>
            <LiveScoutBriefing
              opponentName={
                myColor === "w"
                  ? room.black?.name || "Waiting…"
                  : myColor === "b"
                    ? room.white?.name || "Waiting…"
                    : room.black?.name || room.white?.name || "Waiting…"
              }
              myColor={myColor}
            />
            <p className="text-xs text-[var(--text-dim)] flex items-center gap-1">
              <Users size={12} /> {specCount} spectator{specCount === 1 ? "" : "s"}
            </p>
            <Link
              href={`/watch/live`}
              className="text-[11px] text-amber-400 hover:underline"
            >
              Open in spectator lounge
            </Link>
            <div className="section-title pt-2">Moves</div>
            <div className="font-mono text-xs text-[var(--text-muted)] max-h-48 overflow-y-auto">
              {room.pgnMoves.join(" ") || "Waiting for first move…"}
            </div>
            {room.status === "ended" && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm space-y-1">
                <div className="font-semibold text-base">
                  {room.result === "1-0"
                    ? "White wins"
                    : room.result === "0-1"
                      ? "Black wins"
                      : room.result === "1/2-1/2"
                        ? "Draw"
                        : "Game over"}
                  {" · "}
                  <span className="font-mono text-amber-200">{room.result}</span>
                </div>
                <div className="text-sm text-white">
                  {room.reason ||
                    (room.result === "1/2-1/2"
                      ? "Draw"
                      : room.result === "1-0"
                        ? "White wins"
                        : room.result === "0-1"
                          ? "Black wins"
                          : "Game finished")}
                </div>
                {room.rated && (
                  <div className="text-[11px] text-emerald-300 mt-1">
                    Rated game — local rating updated
                  </div>
                )}
                <p className="text-[11px] text-[var(--text-dim)]">
                  Free forever · rematch unlimited.
                </p>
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
