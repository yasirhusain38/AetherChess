"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import { SkeletonBoard } from "@/components/ui/Skeleton";

/**
 * Code-split ChessBoard (+ chess.js) so marketing / light pages stay thin.
 * Interactive game pages can still import ChessBoard directly for snappier board-first UX.
 */
export const LazyChessBoard = dynamic(
  () => import("@/components/chess/ChessBoard").then((m) => m.ChessBoard),
  {
    ssr: false,
    loading: () => (
      <SkeletonBoard className="max-w-[min(100%,560px)] w-full aspect-square" />
    ),
  },
);

export type LazyChessBoardProps = ComponentProps<typeof LazyChessBoard>;
