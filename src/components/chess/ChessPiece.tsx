"use client";

import { cn } from "@/lib/utils";

type PieceType = "k" | "q" | "r" | "b" | "n" | "p";
type PieceColor = "w" | "b";

/** Lichess default set: Colin Burnett (cburnett) — same as lichess.org */
const PIECE_SRC: Record<string, string> = {
  wk: "/pieces/cburnett/wK.svg",
  wq: "/pieces/cburnett/wQ.svg",
  wr: "/pieces/cburnett/wR.svg",
  wb: "/pieces/cburnett/wB.svg",
  wn: "/pieces/cburnett/wN.svg",
  wp: "/pieces/cburnett/wP.svg",
  bk: "/pieces/cburnett/bK.svg",
  bq: "/pieces/cburnett/bQ.svg",
  br: "/pieces/cburnett/bR.svg",
  bb: "/pieces/cburnett/bB.svg",
  bn: "/pieces/cburnett/bN.svg",
  bp: "/pieces/cburnett/bP.svg",
};

export function pieceSrc(color: string, type: string): string {
  return PIECE_SRC[`${color}${type}`] ?? PIECE_SRC.wp;
}

/**
 * Lichess-style pieces (cburnett SVG set from lichess-org/lila).
 */
const TYPE_NAME: Record<string, string> = {
  k: "king",
  q: "queen",
  r: "rook",
  b: "bishop",
  n: "knight",
  p: "pawn",
};

export function pieceLabel(color: string, type: string, square?: string) {
  const c = color === "b" ? "black" : "white";
  const t = TYPE_NAME[type] || type;
  return square ? `${c} ${t} on ${square}` : `${c} ${t}`;
}

export function ChessPiece({
  type,
  color,
  className,
  draggable,
  onDragStart,
  onDragEnd,
  style,
  square,
  decorative,
}: {
  type: PieceType | string;
  color: PieceColor | string;
  className?: string;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: (e: React.DragEvent) => void;
  style?: React.CSSProperties;
  /** Square id for accessible name, e.g. "e2" */
  square?: string;
  /** Hide from AT if parent board already has a summary */
  decorative?: boolean;
}) {
  const src = pieceSrc(color, type);
  const alt = decorative ? "" : pieceLabel(color, type, square);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={cn("chess-piece-svg piece", className)}
      // Preloaded in root layout — async decode avoids main-thread jank on board paint
      decoding="async"
      loading="eager"
      fetchPriority="low"
      width={80}
      height={80}
      style={{
        ...style,
        objectFit: "contain",
        pointerEvents: draggable ? "auto" : "none",
        userSelect: "none",
      }}
      // Prevent browser drag ghost from fighting our board DnD
      onDrag={(e) => {
        if (!draggable) e.preventDefault();
      }}
    />
  );
}

/** Large knight mark for analysis / coach UI (Lichess white knight) */
export function KnightMark({ className = "w-20 h-20" }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative grid place-items-center rounded-2xl bg-[#262421] border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.4)] p-2",
        className,
      )}
      aria-hidden
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/pieces/cburnett/wN.svg"
        alt=""
        className="w-[85%] h-[85%] object-contain drop-shadow-md"
      />
    </div>
  );
}
