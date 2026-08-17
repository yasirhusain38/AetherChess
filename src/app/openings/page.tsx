"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import { BookOpen, RotateCcw, Check } from "lucide-react";
import { LazyChessBoard as ChessBoard } from "@/components/chess/lazyBoard";
import { PersonalOpenings } from "@/components/openings/PersonalOpenings";
import { OPENING_TREE, type OpeningNode } from "@/lib/chess/openings";
import { useSettings } from "@/lib/hooks/useSettings";
import { emitRewardToast } from "@/components/growth/ToastReward";
import { addXp } from "@/lib/engagement";
import { cn } from "@/lib/utils";
import {
  addLine,
  dueLines,
  listRepertoires,
  reviewLine,
  upsertBook,
} from "@/lib/openings/repertoire";

type Drill = {
  name: string;
  eco?: string;
  line: string[];
};

function collectDrills(nodes: OpeningNode[], prefix: string[] = [], out: Drill[] = []): Drill[] {
  for (const n of nodes) {
    const line = [...prefix, n.san];
    if (n.name) {
      out.push({ name: n.name, eco: n.eco, line });
    }
    if (n.children?.length) collectDrills(n.children, line, out);
  }
  return out;
}

export default function OpeningTrainerPage() {
  const { settings } = useSettings();
  const drills = useMemo(() => collectDrills(OPENING_TREE).slice(0, 24), []);
  const [idx, setIdx] = useState(0);
  const [step, setStep] = useState(0);
  const [msg, setMsg] = useState("Play the book move.");
  const [ok, setOk] = useState(0);
  const [fail, setFail] = useState(0);

  const drill = drills[idx % drills.length];
  const fen = useMemo(() => {
    const c = new Chess();
    for (let i = 0; i < step; i++) {
      try {
        c.move(drill.line[i]);
      } catch {
        break;
      }
    }
    return c.fen();
  }, [drill, step]);

  const lastMove =
    step > 0
      ? (() => {
          const c = new Chess();
          let m = null as { from: string; to: string } | null;
          for (let i = 0; i < step; i++) {
            try {
              const mv = c.move(drill.line[i]);
              if (mv) m = { from: mv.from, to: mv.to };
            } catch {
              break;
            }
          }
          return m;
        })()
      : null;

  const onMove = (m: { from: string; to: string; promotion?: string }) => {
    if (step >= drill.line.length) return false;
    const c = new Chess(fen);
    let moved;
    try {
      moved = c.move({
        from: m.from,
        to: m.to,
        promotion: (m.promotion as "q") || "q",
      });
    } catch {
      return false;
    }
    if (!moved) return false;
    const expected = drill.line[step];
    if (moved.san !== expected) {
      setFail((f) => f + 1);
      setMsg(`Not book — expected ${expected}`);
      return false;
    }
    const next = step + 1;
    setStep(next);
    if (next >= drill.line.length) {
      setOk((o) => o + 1);
      setMsg("Line complete. Nice repertoire work.");
      const r = addXp(12, "Opening drill");
      emitRewardToast({ gain: r.gain, bonus: r.bonus, reason: "Opening line locked" });
    } else {
      setMsg(`Good — ${moved.san}. Continue.`);
    }
    return true;
  };

  const reset = () => {
    setStep(0);
    setMsg("Play the book move.");
  };

  const nextDrill = () => {
    setIdx((i) => i + 1);
    setStep(0);
    setMsg("New line — play the book move.");
  };

  return (
    <div className="space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="section-title flex items-center gap-2">
            <BookOpen size={12} /> Opening trainer
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1">
            Learn openings line by line
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-xl">
            Opening drills — play the repertoire move, get instant feedback, then
            explore full trees in Explorer.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/explore" className="btn btn-secondary !text-sm">
            Full explorer
          </Link>
          <Link href="/tools/next-move" className="btn btn-ghost !text-sm">
            What should I play
          </Link>
        </div>
      </div>

      <PersonalOpenings />

      <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
        <div className="space-y-3 max-w-[min(100%,560px)]">
          <ChessBoard
            fen={fen}
            interactive={step < drill.line.length}
            lastMove={lastMove}
            onMove={onMove}
            boardThemeId={settings.boardTheme}
            showLegalMoves={settings.showLegalMoves}
            showCoordinates={settings.coord}
          />
          <p
            className={cn(
              "text-sm",
              msg.includes("Not") ? "text-[var(--danger)]" : "text-emerald-300",
            )}
          >
            {msg}
          </p>
        </div>

        <div className="panel p-4 space-y-4">
          <div>
            <div className="section-title">Current line</div>
            <div className="font-semibold text-lg mt-1">{drill.name}</div>
            {drill.eco && (
              <div className="text-xs text-[var(--text-dim)] font-mono">{drill.eco}</div>
            )}
            <div className="font-mono text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
              {drill.line.map((s, i) => (
                <span
                  key={i}
                  className={cn(i < step && "text-emerald-400", i === step && "text-amber-300")}
                >
                  {i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ` : ""}
                  {s}{" "}
                </span>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button type="button" className="btn btn-secondary flex-1" onClick={reset}>
              <RotateCcw size={14} /> Reset
            </button>
            <button type="button" className="btn btn-primary flex-1" onClick={nextDrill}>
              Next line
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="glass rounded-xl p-3">
              <div className="text-[10px] uppercase text-[var(--text-dim)]">Completed</div>
              <div className="font-mono text-xl text-emerald-400">{ok}</div>
            </div>
            <div className="glass rounded-xl p-3">
              <div className="text-[10px] uppercase text-[var(--text-dim)]">Misses</div>
              <div className="font-mono text-xl text-amber-400">{fail}</div>
            </div>
          </div>

          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            <div className="section-title">Pick a repertoire</div>
            {drills.map((d, i) => (
              <button
                key={d.name + i}
                type="button"
                onClick={() => {
                  setIdx(i);
                  setStep(0);
                  setMsg("Play the book move.");
                }}
                className={cn(
                  "w-full text-left rounded-lg px-2.5 py-2 text-sm border transition-colors",
                  i === idx % drills.length
                    ? "border-emerald-500/40 bg-emerald-500/10"
                    : "border-transparent hover:bg-white/5",
                )}
              >
                <span className="font-medium">{d.name}</span>
                {d.eco && (
                  <span className="text-[10px] text-[var(--text-dim)] ml-2 font-mono">{d.eco}</span>
                )}
              </button>
            ))}
          </div>

          <div className="text-xs text-[var(--text-dim)] flex items-start gap-1.5">
            <Check size={12} className="text-emerald-400 mt-0.5 shrink-0" />
            After a game review exposes a hole, drill that ECO here.
          </div>

          <RepertoirePanel
            lineName={drill.name}
            eco={drill.eco}
            sans={drill.line}
          />
        </div>
      </div>
    </div>
  );
}

function RepertoirePanel({
  lineName,
  eco,
  sans,
}: {
  lineName: string;
  eco?: string;
  sans: string[];
}) {
  const [msg, setMsg] = useState<string | null>(null);
  const books = typeof window === "undefined" ? [] : listRepertoires();
  const due = typeof window === "undefined" ? [] : dueLines();

  return (
    <div className="border-t border-white/10 pt-3 space-y-2">
      <div className="section-title">Your repertoire</div>
      <button
        type="button"
        className="btn btn-secondary w-full !text-xs"
        onClick={() => {
          const book = upsertBook("Main book");
          addLine(book.id, { name: lineName, color: "white", sans, eco });
          setMsg(`Saved “${lineName}”`);
        }}
      >
        Save this line
      </button>
      {msg && <p className="text-[11px] text-emerald-300">{msg}</p>}
      {due[0] && (
        <p className="text-[11px] text-amber-300">
          Due: {due[0].line.name} ({due.length} lines)
        </p>
      )}
      {books[0] && (
        <ul className="text-[11px] text-[var(--text-muted)] space-y-1 max-h-24 overflow-y-auto">
          {books[0].lines.slice(0, 8).map((l) => (
            <li key={l.id} className="flex justify-between gap-2">
              <span className="truncate">{l.name}</span>
              <button
                type="button"
                className="text-emerald-400"
                onClick={() => {
                  reviewLine(books[0].id, l.id, true);
                  setMsg(`Reviewed ${l.name}`);
                }}
              >
                Knew it
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
