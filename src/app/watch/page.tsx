"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import { Eye, Radio } from "lucide-react";
import { LazyChessBoard as ChessBoard } from "@/components/chess/lazyBoard";
import { BOT_PRESETS } from "@/lib/chess/botPresets";
import { lazyEngineMove, lazyPickBotMove } from "@/lib/chess/botLazy";
import { useSettings } from "@/lib/hooks/useSettings";
import { LiveRoomsPeek } from "@/components/live/LiveRoomsPeek";
import { cn } from "@/lib/utils";

export default function WatchPage() {
  const { settings } = useSettings();
  const [fen, setFen] = useState(() => new Chess().fen());
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [status, setStatus] = useState("Exhibition: Aurora vs Quasar");
  const [paused, setPaused] = useState(false);
  const white = BOT_PRESETS.aurora;
  const black = BOT_PRESETS.quasar;
  const busy = useRef(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      if (busy.current) return;
      void (async () => {
        const c = new Chess(fen);
        if (c.isGameOver()) {
          const n = new Chess();
          setFen(n.fen());
          setLastMove(null);
          setStatus("Exhibition rematch · Aurora vs Quasar");
          return;
        }
        busy.current = true;
        const bot = c.turn() === "w" ? white : black;
        const move = (await lazyEngineMove(fen, 2)) ?? (await lazyPickBotMove(fen, bot));
        if (move) {
          c.move(move);
          setFen(c.fen());
          setLastMove({ from: move.from, to: move.to });
          setStatus(
            `${c.turn() === "b" ? white.name : black.name} played ${move.san ?? ""}`,
          );
        }
        busy.current = false;
      })();
    }, 1400);
    return () => window.clearInterval(id);
  }, [fen, paused, white, black]);

  return (
    <div className="fade-up space-y-6">
      <div>
        <div className="section-title">Watch</div>
        <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
          <Eye className="text-amber-400" size={28} />
          Watch
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Real rooms first. The board below is a local bot exhibition so the page is never empty —
          it is not a broadcast and there is no simulated crowd.
        </p>
      </div>

      <Link
        href="/watch/live"
        className="panel panel-hover p-4 flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <Radio className="text-rose-400" size={22} />
          <div>
            <div className="font-semibold text-sm">Spectator lounge</div>
            <p className="text-xs text-[var(--text-muted)]">
              Public multiplayer rooms only. Empty if nobody is playing.
            </p>
          </div>
        </div>
        <span className="btn btn-primary !py-1.5 !text-xs">Open lounge</span>
      </Link>

      <LiveRoomsPeek />

      <div className="space-y-3 max-w-[min(100%,560px)]">
        <div className="flex items-center justify-between text-sm">
          <span>
            <span className="text-white font-medium">{white.name}</span>
            <span className="text-[var(--text-dim)]"> vs </span>
            <span className="text-white font-medium">{black.name}</span>
            <span className="ml-2 text-[10px] uppercase tracking-wider text-amber-300">
              Exhibition
            </span>
          </span>
          <span className="text-xs text-[var(--text-muted)]">{status}</span>
        </div>
        <ChessBoard
          fen={fen}
          interactive={false}
          lastMove={lastMove}
          boardThemeId={settings.boardTheme}
          showCoordinates={settings.coord}
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={cn("chip", paused && "chip-active")}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? "Resume" : "Pause"}
          </button>
          <button
            type="button"
            className="chip"
            onClick={() => {
              setFen(new Chess().fen());
              setLastMove(null);
              setStatus("Exhibition: new game");
            }}
          >
            New exhibition
          </button>
        </div>
      </div>
    </div>
  );
}
