"use client";

import {
  ChevronsLeft,
  ChevronsRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { gradeTone, gradeLabel } from "@/lib/review/classify";
import type { ReviewMove } from "@/lib/review/types";
import { cn } from "@/lib/utils";

export function MoveNavigator({
  moves,
  cursor,
  onCursor,
  compact,
}: {
  moves: ReviewMove[];
  cursor: number;
  onCursor: (n: number) => void;
  /** Larger controls, less list height — for mobile / tight layouts */
  compact?: boolean;
}) {
  const pairs: { n: number; w?: ReviewMove; b?: ReviewMove; wi: number; bi?: number }[] =
    [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push({
      n: Math.floor(i / 2) + 1,
      w: moves[i],
      wi: i + 1,
      b: moves[i + 1],
      bi: moves[i + 1] ? i + 2 : undefined,
    });
  }

  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#12161c] overflow-hidden">
      {/* Big seek controls — always easy to hit without scrolling the page */}
      <div className="flex items-center justify-between gap-2 px-2 sm:px-3 py-2 border-b border-white/[0.06]">
        <div className="flex gap-1.5 sm:gap-2 flex-1 justify-center sm:justify-start">
          <NavBtn onClick={() => onCursor(0)} title="Start (Home)" large>
            <ChevronsLeft size={22} strokeWidth={2.5} />
          </NavBtn>
          <NavBtn onClick={() => onCursor(cursor - 1)} title="Previous (←)" large>
            <ChevronLeft size={26} strokeWidth={2.5} />
          </NavBtn>
          <NavBtn onClick={() => onCursor(cursor + 1)} title="Next (→)" large primary>
            <ChevronRight size={26} strokeWidth={2.5} />
          </NavBtn>
          <NavBtn onClick={() => onCursor(moves.length)} title="End" large>
            <ChevronsRight size={22} strokeWidth={2.5} />
          </NavBtn>
        </div>
        <span className="text-xs sm:text-sm text-[var(--text-dim)] font-mono tabular-nums shrink-0 px-1">
          {cursor}/{moves.length}
        </span>
      </div>
      <div
        className={cn(
          "flex flex-wrap gap-x-1 gap-y-1 p-2 content-start overflow-y-auto",
          compact ? "max-h-16 sm:max-h-20" : "max-h-24 sm:max-h-28",
        )}
      >
        {pairs.map((p) => (
          <span key={p.n} className="inline-flex items-center gap-0.5 text-sm">
            <span className="text-[var(--text-dim)] font-mono text-xs w-5 text-right">
              {p.n}.
            </span>
            {p.w && (
              <MoveChip
                move={p.w}
                active={cursor === p.wi}
                onClick={() => onCursor(p.wi)}
              />
            )}
            {p.b && p.bi != null && (
              <MoveChip
                move={p.b}
                active={cursor === p.bi}
                onClick={() => onCursor(p.bi!)}
              />
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

function MoveChip({
  move,
  active,
  onClick,
}: {
  move: ReviewMove;
  active: boolean;
  onClick: () => void;
}) {
  const tone = gradeTone(move.grade);
  return (
    <button
      type="button"
      onClick={onClick}
      title={`${gradeLabel(move.grade)} · CPL ${move.cpl}`}
      className={cn(
        "px-1.5 py-0.5 rounded font-mono text-[13px] transition-colors min-h-[28px]",
        active ? `${tone.bg} ${tone.text} ring-1 ${tone.ring}` : "hover:bg-white/5",
        !active && tone.text,
      )}
    >
      {move.san}
    </button>
  );
}

function NavBtn({
  children,
  onClick,
  title,
  large,
  primary,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  large?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={cn(
        "rounded-xl flex items-center justify-center transition-colors touch-manipulation",
        large ? "h-12 w-12 sm:h-11 sm:w-11" : "p-1.5",
        primary
          ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 hover:bg-emerald-500/35"
          : "text-[var(--text-muted)] bg-white/[0.04] border border-white/10 hover:bg-white/10 hover:text-white",
      )}
    >
      {children}
    </button>
  );
}
