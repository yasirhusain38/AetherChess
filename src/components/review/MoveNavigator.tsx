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
}: {
  moves: ReviewMove[];
  cursor: number;
  onCursor: (n: number) => void;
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
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-white/[0.06]">
        <div className="flex gap-1">
          <NavBtn onClick={() => onCursor(0)} title="Start">
            <ChevronsLeft size={16} />
          </NavBtn>
          <NavBtn onClick={() => onCursor(cursor - 1)} title="Back">
            <ChevronLeft size={16} />
          </NavBtn>
          <NavBtn onClick={() => onCursor(cursor + 1)} title="Forward">
            <ChevronRight size={16} />
          </NavBtn>
          <NavBtn onClick={() => onCursor(moves.length)} title="End">
            <ChevronsRight size={16} />
          </NavBtn>
        </div>
        <span className="text-[11px] text-[var(--text-dim)] font-mono">
          {cursor}/{moves.length}
        </span>
      </div>
      <div className="flex flex-wrap gap-x-1 gap-y-1 p-2 max-h-28 overflow-y-auto content-start">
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
        "px-1.5 py-0.5 rounded font-mono text-[13px] transition-colors",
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
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-white/8 hover:text-white transition-colors"
    >
      {children}
    </button>
  );
}
