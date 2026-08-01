"use client";

import { ChessPiece } from "@/components/chess/ChessPiece";

export function PromotionPicker({
  color,
  onPick,
}: {
  color: "w" | "b";
  onPick: (piece: "q" | "r" | "b" | "n") => void;
}) {
  const pieces = ["q", "r", "b", "n"] as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
      <div className="panel p-4 space-y-3 glow-ring max-w-sm w-full">
        <div className="font-semibold text-center">Promote pawn</div>
        <div className="grid grid-cols-4 gap-2">
          {pieces.map((p) => (
            <button
              key={p}
              type="button"
              className="aspect-square rounded-2xl border border-white/10 bg-[#baca44]/35 p-1 hover:border-emerald-500/50 hover:bg-emerald-500/15 transition-colors flex items-center justify-center"
              onClick={() => onPick(p)}
              aria-label={`Promote to ${p}`}
            >
              <ChessPiece type={p} color={color} className="w-[90%] h-[90%] !cursor-pointer" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
