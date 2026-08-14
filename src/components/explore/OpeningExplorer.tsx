"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Chess } from "chess.js";
import { Compass, Loader2, RotateCcw, User } from "lucide-react";
import { LazyChessBoard as ChessBoard } from "@/components/chess/lazyBoard";
import { walkOpening } from "@/lib/chess/openings";
import { useSettings } from "@/lib/hooks/useSettings";
import { cn } from "@/lib/utils";

type ExplorerMove = {
  uci: string;
  san: string;
  white: number;
  draws: number;
  black: number;
  games: number;
  averageRating?: number;
};

type ExplorerData = {
  white: number;
  draws: number;
  black: number;
  moves: ExplorerMove[];
  opening?: { eco?: string; name?: string } | null;
  source?: string;
  error?: string;
};

const RATING_BANDS = [
  { id: "", label: "All ratings" },
  { id: "1600", label: "1600+" },
  { id: "1800", label: "1800+" },
  { id: "2000", label: "2000+" },
  { id: "2200", label: "2200+" },
  { id: "2500", label: "2500+" },
];

const SPEEDS = [
  { id: "", label: "All TCs" },
  { id: "bullet", label: "Bullet" },
  { id: "blitz", label: "Blitz" },
  { id: "rapid", label: "Rapid" },
  { id: "classical", label: "Classical" },
];

function pct(n: number, total: number) {
  if (!total) return 0;
  return Math.round((n / total) * 1000) / 10;
}

function Bar({ w, d, b }: { w: number; d: number; b: number }) {
  const t = w + d + b || 1;
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10">
      <div className="bg-white/90" style={{ width: `${(w / t) * 100}%` }} title={`White ${pct(w, t)}%`} />
      <div className="bg-white/35" style={{ width: `${(d / t) * 100}%` }} title={`Draw ${pct(d, t)}%`} />
      <div className="bg-emerald-600/80" style={{ width: `${(b / t) * 100}%` }} title={`Black ${pct(b, t)}%`} />
    </div>
  );
}

export function OpeningExplorer({
  compact,
  initialSans,
  onFenChange,
}: {
  compact?: boolean;
  initialSans?: string[];
  onFenChange?: (fen: string) => void;
}) {
  const { settings } = useSettings();
  const [moves, setMoves] = useState<string[]>(initialSans || []);
  const [source, setSource] = useState<"lichess" | "masters">("lichess");
  const [speed, setSpeed] = useState("");
  const [rating, setRating] = useState("");
  const [player, setPlayer] = useState("");
  const [playerMode, setPlayerMode] = useState(false);
  const [data, setData] = useState<ExplorerData | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const fen = useMemo(() => {
    const c = new Chess();
    for (const san of moves) {
      try {
        c.move(san);
      } catch {
        break;
      }
    }
    return c.fen();
  }, [moves]);

  const lastMove = useMemo(() => {
    if (!moves.length) return null;
    const c = new Chess();
    let lm: { from: string; to: string } | null = null;
    for (const san of moves) {
      const m = c.move(san);
      if (m) lm = { from: m.from, to: m.to };
    }
    return lm;
  }, [moves]);

  const local = useMemo(() => walkOpening(moves), [moves]);

  const playUci = useCallback((uci: string, sanHint?: string) => {
    const c = new Chess(fen);
    try {
      if (sanHint) {
        const m = c.move(sanHint);
        if (m) {
          setMoves((prev) => [...prev, m.san]);
          return;
        }
      }
      const from = uci.slice(0, 2);
      const to = uci.slice(2, 4);
      const promotion = uci.length > 4 ? uci[4] : undefined;
      const m = c.move({ from, to, promotion: promotion as "q" | undefined });
      if (m) setMoves((prev) => [...prev, m.san]);
    } catch {
      /* */
    }
  }, [fen]);

  const onBoardMove = (m: { from: string; to: string; promotion?: "q" | "r" | "b" | "n" }) => {
    const c = new Chess(fen);
    try {
      const moved = c.move({ from: m.from, to: m.to, promotion: m.promotion ?? "q" });
      if (!moved) return false;
      setMoves((prev) => [...prev, moved.san]);
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    onFenChange?.(fen);
  }, [fen, onFenChange]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      setErr(null);
      try {
        const q = new URLSearchParams();
        q.set("fen", fen);
        q.set("source", source);
        if (speed) q.set("speeds", speed);
        if (rating) {
          // Lichess expects comma bands; pass single band and higher is handled by API as exact buckets
          q.set("ratings", rating);
        }
        if (playerMode && player.trim()) {
          q.set("player", player.trim());
          q.set("color", fen.includes(" w ") ? "white" : "black");
        }
        const r = await fetch(`/api/explorer/opening?${q}`, { cache: "force-cache" });
        const d = await r.json();
        if (cancelled) return;
        if (!r.ok) throw new Error(d.error || "Failed");
        setData(d);
      } catch (e) {
        if (!cancelled) {
          setErr(e instanceof Error ? e.message : "Explorer unavailable");
          // local book fallback
          const next = local.next;
          setData({
            white: 0,
            draws: 0,
            black: 0,
            moves: next.map((n) => ({
              uci: "",
              san: n.san,
              white: n.white,
              draws: n.draw,
              black: n.black,
              games: n.games,
            })),
            opening: local.current
              ? { name: local.current.name, eco: local.current.eco }
              : null,
            source: "local",
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [fen, source, speed, rating, playerMode, player, local]);

  const total = (data?.white || 0) + (data?.draws || 0) + (data?.black || 0);

  return (
    <div className={cn("space-y-4", compact && "space-y-3")}>
      {!compact && (
        <div>
          <div className="section-title">Statistical explorer</div>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
            <Compass className="text-amber-400" size={28} />
            Opening Explorer
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-2xl">
            Live stats from Lichess (masters or online) — move frequency, W/D/L, rating filters.
            Falls back to the embedded book if the API is offline.
          </p>
        </div>
      )}

      <div className={cn("grid gap-4 items-start", compact ? "grid-cols-1" : "lg:grid-cols-[minmax(0,1fr)_380px]")}>
        {!compact && (
          <div className="space-y-3 max-w-[min(100%,560px)]">
            <ChessBoard
              fen={fen}
              lastMove={lastMove}
              onMove={onBoardMove}
              boardThemeId={settings.boardTheme}
              showLegalMoves={settings.showLegalMoves}
              showCoordinates={settings.coord}
            />
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-secondary !py-2" onClick={() => setMoves([])}>
                <RotateCcw size={14} />
                Reset
              </button>
              <button
                type="button"
                className="btn btn-ghost !py-2"
                onClick={() => setMoves((m) => m.slice(0, -1))}
                disabled={!moves.length}
              >
                Back
              </button>
            </div>
            <p className="text-xs font-mono text-[var(--text-dim)] break-all">
              {moves.length ? moves.join(" ") : "Starting position"}
            </p>
          </div>
        )}

        <div className="panel p-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              className={cn("chip !text-xs", source === "lichess" && !playerMode && "chip-active")}
              onClick={() => {
                setSource("lichess");
                setPlayerMode(false);
              }}
            >
              Lichess
            </button>
            <button
              type="button"
              className={cn("chip !text-xs", source === "masters" && !playerMode && "chip-active")}
              onClick={() => {
                setSource("masters");
                setPlayerMode(false);
              }}
            >
              Masters
            </button>
            <button
              type="button"
              className={cn("chip !text-xs", playerMode && "chip-active")}
              onClick={() => setPlayerMode(true)}
            >
              <User size={12} /> Player
            </button>
          </div>

          {playerMode && (
            <input
              className="input !py-2 !text-sm"
              placeholder="Lichess username (e.g. DrNykterstein)"
              value={player}
              onChange={(e) => setPlayer(e.target.value)}
            />
          )}

          {!playerMode && source === "lichess" && (
            <>
              <div className="flex flex-wrap gap-1.5">
                {SPEEDS.map((s) => (
                  <button
                    key={s.id || "all"}
                    type="button"
                    className={cn("chip !text-xs", speed === s.id && "chip-active")}
                    onClick={() => setSpeed(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {RATING_BANDS.map((r) => (
                  <button
                    key={r.id || "all"}
                    type="button"
                    className={cn("chip !text-xs", rating === r.id && "chip-active")}
                    onClick={() => setRating(r.id)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="text-xs text-[var(--text-muted)]">
            {data?.opening?.eco && <span className="font-mono text-amber-300">{data.opening.eco} · </span>}
            {data?.opening?.name || local.current?.name || "Position"}
            {loading && (
              <span className="inline-flex items-center gap-1 ml-2">
                <Loader2 size={12} className="animate-spin" /> loading
              </span>
            )}
          </div>

          {total > 0 && (
            <div className="space-y-1">
              <Bar w={data!.white} d={data!.draws} b={data!.black} />
              <div className="flex justify-between text-[10px] font-mono text-[var(--text-dim)]">
                <span>W {pct(data!.white, total)}%</span>
                <span>D {pct(data!.draws, total)}%</span>
                <span>B {pct(data!.black, total)}%</span>
                <span>{total.toLocaleString()} games</span>
              </div>
            </div>
          )}

          {err && data?.source === "local" && (
            <p className="text-[11px] text-amber-300/90">
              Live explorer offline — showing embedded sample book.
            </p>
          )}

          <div className="max-h-[360px] overflow-y-auto divide-y divide-white/5 border border-white/5 rounded-xl">
            {(data?.moves || []).length === 0 && !loading && (
              <p className="p-3 text-xs text-[var(--text-dim)]">No moves in database for this position.</p>
            )}
            {(data?.moves || [])
              .slice()
              .sort((a, b) => b.games - a.games)
              .map((m) => {
                const g = m.games || m.white + m.draws + m.black;
                return (
                  <button
                    key={m.uci + m.san}
                    type="button"
                    className="w-full text-left px-3 py-2.5 hover:bg-white/5 transition-colors space-y-1"
                    onClick={() => playUci(m.uci, m.san)}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-sm text-white">{m.san}</span>
                      <span className="text-[11px] font-mono text-[var(--text-dim)]">
                        {g.toLocaleString()}
                        {m.averageRating ? ` · ~${m.averageRating}` : ""}
                      </span>
                    </div>
                    <Bar w={m.white} d={m.draws} b={m.black} />
                    <div className="flex gap-2 text-[10px] font-mono text-[var(--text-dim)]">
                      <span>{pct(m.white, g)}% W</span>
                      <span>{pct(m.draws, g)}% D</span>
                      <span>{pct(m.black, g)}% B</span>
                    </div>
                  </button>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
