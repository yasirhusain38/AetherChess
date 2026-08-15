"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import { Landmark, RotateCcw } from "lucide-react";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { ENDGAME_DRILLS, type EndgameDrill } from "@/lib/endgame/positions";
import { useSettings } from "@/lib/hooks/useSettings";
import { playSound } from "@/lib/chess/sound";
import { cn } from "@/lib/utils";
import { lsGet, lsSet } from "@/lib/storage/scope";

type Tb = {
  category?: string;
  dtz?: number | null;
  dtm?: number | null;
  moves?: { san: string; category?: string; dtz?: number | null }[];
  error?: string;
};

const CATS = ["All", ...Array.from(new Set(ENDGAME_DRILLS.map((d) => d.category)))];

export default function EndgameTrainerPage() {
  const { settings } = useSettings();
  const [cat, setCat] = useState("All");
  const pool = useMemo(
    () => (cat === "All" ? ENDGAME_DRILLS : ENDGAME_DRILLS.filter((d) => d.category === cat)),
    [cat],
  );
  const [idx, setIdx] = useState(0);
  const drill: EndgameDrill = pool[idx % pool.length];
  const [fen, setFen] = useState(drill.fen);
  const [moves, setMoves] = useState(0);
  const [msg, setMsg] = useState(drill.idea);
  const [tb, setTb] = useState<Tb | null>(null);
  const [mastery, setMastery] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      setMastery(JSON.parse(lsGet("aether.endgame.mastery") || "{}"));
    } catch {
      /* */
    }
  }, []);

  useEffect(() => {
    setFen(drill.fen);
    setMoves(0);
    setMsg(drill.idea);
  }, [drill]);

  useEffect(() => {
    let cancelled = false;
    void fetch(`/api/tablebase?fen=${encodeURIComponent(fen)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setTb(d);
      })
      .catch(() => {
        if (!cancelled) setTb(null);
      });
    return () => {
      cancelled = true;
    };
  }, [fen]);

  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    const c = new Chess(fen);
    let played;
    try {
      played = c.move({ from: m.from, to: m.to, promotion: m.promotion || "q" });
    } catch {
      return false;
    }
    if (!played) return false;
    playSound("move", settings.sound);
    setFen(c.fen());
    setMoves((n) => n + 1);
    if (c.isCheckmate()) {
      if (drill.goal === "win") {
        setMsg("Converted. Mastered.");
        const next = { ...mastery, [drill.id]: true };
        setMastery(next);
        lsSet("aether.endgame.mastery", JSON.stringify(next));
      } else setMsg("Mated — that was a draw task.");
    } else if (c.isDraw()) {
      setMsg(drill.goal === "draw" ? "Hold successful." : "Drawn — keep converting.");
      if (drill.goal === "draw") {
        const next = { ...mastery, [drill.id]: true };
        setMastery(next);
        lsSet("aether.endgame.mastery", JSON.stringify(next));
      }
    }
    return true;
  };

  const done = Object.keys(mastery).filter((k) => mastery[k]).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6 page-enter">
      <div>
        <Link href="/learn" className="text-xs text-amber-400 hover:underline">
          ← Learn
        </Link>
        <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
          <Landmark className="text-emerald-400" />
          Endgame trainer
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Theoretical positions + live Syzygy tablebase (WDL / DTZ). {done}/{ENDGAME_DRILLS.length}{" "}
          mastered.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {CATS.map((c) => (
          <button
            key={c}
            type="button"
            className={cn("chip !text-xs", cat === c && "chip-active")}
            onClick={() => {
              setCat(c);
              setIdx(0);
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
        <div className="space-y-3 max-w-[min(100%,520px)]">
          <ChessBoard
            fen={fen}
            interactive
            onMove={onMove}
            boardThemeId={settings.boardTheme}
            showLegalMoves={settings.showLegalMoves}
            showCoordinates={settings.coord}
            orientation={drill.side === "b" ? "black" : "white"}
          />
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-secondary !text-sm"
              onClick={() => {
                setFen(drill.fen);
                setMoves(0);
                setMsg(drill.idea);
              }}
            >
              <RotateCcw size={14} /> Reset
            </button>
            <button
              type="button"
              className="btn btn-ghost !text-sm"
              onClick={() => setIdx((i) => i + 1)}
            >
              Next drill
            </button>
          </div>
        </div>

        <div className="panel p-4 space-y-3">
          <div className="section-title">{drill.category}</div>
          <h2 className="font-semibold">{drill.name}</h2>
          <p className="text-sm text-[var(--text-muted)]">{msg}</p>
          <p className="text-xs text-[var(--text-dim)]">
            Goal: {drill.goal} · {moves} moves · {drill.side === "w" ? "White" : "Black"} to start
          </p>
          {drill.keySan && (
            <p className="text-xs text-amber-300">Key idea often starts with {drill.keySan}</p>
          )}
          {mastery[drill.id] && <p className="text-xs text-emerald-300">Marked mastered</p>}

          <div className="border-t border-white/10 pt-3 space-y-2">
            <div className="section-title">Tablebase</div>
            {!tb && <p className="text-xs text-[var(--text-dim)]">Looking up Syzygy…</p>}
            {tb?.error && <p className="text-xs text-rose-300">{tb.error}</p>}
            {tb && !tb.error && (
              <>
                <p className="text-sm">
                  WDL: <span className="font-mono text-emerald-300">{tb.category ?? "—"}</span>
                  {tb.dtm != null && (
                    <span className="text-[var(--text-dim)] text-xs"> · DTM {tb.dtm}</span>
                  )}
                  {tb.dtz != null && (
                    <span className="text-[var(--text-dim)] text-xs"> · DTZ {tb.dtz}</span>
                  )}
                </p>
                <ul className="text-xs font-mono space-y-1 text-[var(--text-muted)]">
                  {(tb.moves || []).slice(0, 6).map((m) => (
                    <li key={m.san}>
                      {m.san}{" "}
                      <span className="text-[var(--text-dim)]">
                        {m.category}
                        {m.dtz != null ? ` dtz ${m.dtz}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
