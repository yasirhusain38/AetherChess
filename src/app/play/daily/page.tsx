"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Mail, RefreshCw, Swords } from "lucide-react";
import { LazyChessBoard as ChessBoard } from "@/components/chess/lazyBoard";
import { cn } from "@/lib/utils";
import { getMpPlayerId } from "@/lib/identity/player";

type DailyGame = {
  id: string;
  code: string;
  status: string;
  timeControl: string;
  variant: string;
  white: string;
  black: string;
  turn: "w" | "b";
  yourTurn: boolean;
  fen: string;
  ply: number;
};

export default function DailyInboxPage() {
  const [games, setGames] = useState<DailyGame[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const pid = typeof window !== "undefined" ? getMpPlayerId() : null;
    if (!pid) {
      setGames([]);
      setLoading(false);
      return;
    }
    try {
      const r = await fetch(`/api/mp/daily?playerId=${pid}`, { cache: "no-store" });
      const d = await r.json();
      setGames(d.games || []);
    } catch {
      setGames([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const t = window.setInterval(load, 15000);
    return () => window.clearInterval(t);
  }, [load]);

  const yours = games.filter((g) => g.yourTurn);
  const waiting = games.filter((g) => !g.yourTurn);

  return (
    <div className="fade-up space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="section-title">Correspondence</div>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
            <Mail className="text-amber-400" size={26} />
            Daily games
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Multi-day games — play many at once. Create a 1-day or 3-day room from Live play.
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost !py-2" onClick={() => void load()}>
            <RefreshCw size={14} /> Refresh
          </button>
          <Link href="/play/live" className="btn btn-primary !py-2 !text-sm">
            <Swords size={14} /> New daily game
          </Link>
        </div>
      </div>

      {loading && <p className="text-sm text-[var(--text-dim)]">Loading inbox…</p>}

      {!loading && games.length === 0 && (
        <div className="panel p-8 text-center space-y-3">
          <p className="text-sm text-[var(--text-muted)]">
            No correspondence games yet. On Live play, pick <strong>1 day</strong> or{" "}
            <strong>3 days</strong> and create a room or send a challenge link.
          </p>
          <Link href="/play/live" className="btn btn-secondary !text-sm">
            Open live lobby
          </Link>
        </div>
      )}

      {yours.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-emerald-300">Your move ({yours.length})</h2>
          {yours.map((g) => (
            <DailyCard key={g.id} g={g} highlight />
          ))}
        </section>
      )}

      {waiting.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-[var(--text-muted)]">
            Waiting on opponent ({waiting.length})
          </h2>
          {waiting.map((g) => (
            <DailyCard key={g.id} g={g} />
          ))}
        </section>
      )}
    </div>
  );
}

function DailyCard({ g, highlight }: { g: DailyGame; highlight?: boolean }) {
  return (
    <Link
      href={`/play/live?code=${g.code}`}
      className={cn(
        "panel panel-hover p-3 flex gap-3 items-center",
        highlight && "border-emerald-500/35",
      )}
    >
      <div className="w-20 shrink-0 hidden sm:block">
        <ChessBoard fen={g.fen} interactive={false} showLegalMoves={false} className="!rounded-lg" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-medium truncate">
          {g.white} vs {g.black}
        </div>
        <div className="text-xs text-[var(--text-dim)] mt-0.5">
          {g.timeControl} · {g.variant} · {g.ply} ply · {g.code}
        </div>
        <div className="text-[11px] mt-1 text-amber-300">
          {g.status === "waiting"
            ? "Waiting for opponent to join"
            : g.yourTurn
              ? "Your turn"
              : `${g.turn === "w" ? "White" : "Black"} to move`}
        </div>
      </div>
    </Link>
  );
}
