"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { useSettings } from "@/lib/hooks/useSettings";

export default function FenToolPage() {
  const { settings } = useSettings();
  const [fen, setFen] = useState(new Chess().fen());
  const valid = useMemo(() => {
    try {
      new Chess(fen);
      return true;
    } catch {
      return false;
    }
  }, [fen]);

  return (
    <div className="max-w-xl mx-auto space-y-4 page-enter">
      <h1 className="text-3xl font-semibold">FEN tool</h1>
      <p className="text-sm text-[var(--text-muted)]">
        Paste a FEN, see the board, jump to analysis or review. No server upload.
      </p>
      <textarea
        className="input font-mono text-xs min-h-[72px]"
        value={fen}
        onChange={(e) => setFen(e.target.value)}
      />
      {!valid && <p className="text-xs text-rose-300">Invalid FEN</p>}
      {valid && (
        <ChessBoard
          fen={fen}
          interactive={false}
          boardThemeId={settings.boardTheme}
          showCoordinates={settings.coord}
        />
      )}
      <div className="flex gap-2">
        <Link href={`/tools/analysis`} className="btn btn-secondary !text-sm">
          Analysis board
        </Link>
        <Link
          href={`/review?pgn=${encodeURIComponent(`[FEN "${fen}"]\n*`)}`}
          className="btn btn-primary !text-sm"
        >
          Review position
        </Link>
      </div>
    </div>
  );
}
