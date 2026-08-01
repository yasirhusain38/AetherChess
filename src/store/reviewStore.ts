"use client";

import { create } from "zustand";
import {
  analyzeGamePgn,
  analyzeGamePgnFallback,
} from "@/lib/review/analyzeGame";
import type {
  Arrow,
  GameReviewResult,
  ReviewStatus,
  ReviewTab,
} from "@/lib/review/types";
import { Chess } from "chess.js";

interface ReviewState {
  status: ReviewStatus;
  progress: number;
  progressMsg: string;
  error: string | null;
  result: GameReviewResult | null;
  /** 0 = start position; n = after move n-1 */
  cursor: number;
  tab: ReviewTab;
  orientation: "white" | "black";
  showBestArrow: boolean;
  exploring: boolean;
  exploreFen: string | null;
  liveEval: string | null;
  depth: number;

  setTab: (t: ReviewTab) => void;
  setCursor: (n: number) => void;
  step: (delta: number) => void;
  setOrientation: (o: "white" | "black") => void;
  setShowBestArrow: (v: boolean) => void;
  setDepth: (d: number) => void;
  reset: () => void;
  loadPgnAndAnalyze: (pgn: string) => Promise<void>;

  fenAtCursor: () => string;
  lastMoveAtCursor: () => { from: string; to: string } | null;
  arrowsAtCursor: () => Arrow[];
  currentMove: () => GameReviewResult["moves"][0] | null;
}

export const useReviewStore = create<ReviewState>((set, get) => ({
  status: "idle",
  progress: 0,
  progressMsg: "",
  error: null,
  result: null,
  cursor: 0,
  tab: "report",
  orientation: "white",
  showBestArrow: true,
  exploring: false,
  exploreFen: null,
  liveEval: null,
  depth: 14,

  setTab: (tab) => set({ tab }),
  setCursor: (cursor) =>
    set({
      cursor: Math.max(0, Math.min(cursor, get().result?.moves.length ?? 0)),
      exploring: false,
      exploreFen: null,
    }),
  step: (delta) => {
    const { cursor, result } = get();
    if (!result) return;
    get().setCursor(cursor + delta);
  },
  setOrientation: (orientation) => set({ orientation }),
  setShowBestArrow: (showBestArrow) => set({ showBestArrow }),
  setDepth: (depth) => set({ depth }),
  reset: () =>
    set({
      status: "idle",
      progress: 0,
      progressMsg: "",
      error: null,
      result: null,
      cursor: 0,
      exploring: false,
      exploreFen: null,
      liveEval: null,
    }),

  loadPgnAndAnalyze: async (pgn: string) => {
    set({
      status: "loading-engine",
      progress: 1,
      progressMsg: "Preparing your review…",
      error: null,
      result: null,
      cursor: 0,
    });
    try {
      const depth = get().depth;
      let result: GameReviewResult;
      try {
        result = await analyzeGamePgn(pgn, {
          depth,
          onProgress: (p) =>
            set({
              status: "analyzing",
              progress: p.percent,
              progressMsg: p.message,
            }),
        });
      } catch (e) {
        console.warn("Stockfish analysis failed, fallback", e);
        set({ progressMsg: "Engine fallback — quick analysis…" });
        result = await analyzeGamePgnFallback(pgn);
      }
      set({
        status: "ready",
        result,
        progress: 100,
        progressMsg: "Done",
        cursor: 0,
        tab: "report",
        liveEval: formatCp(result.evalGraph[0] ?? 0),
      });
    } catch (e) {
      set({
        status: "error",
        error: e instanceof Error ? e.message : "Analysis failed",
      });
    }
  },

  fenAtCursor: () => {
    const { result, cursor, exploreFen, exploring } = get();
    if (exploring && exploreFen) return exploreFen;
    if (!result) return new Chess().fen();
    if (cursor <= 0) {
      const c = new Chess();
      try {
        c.loadPgn(result.pgn, { strict: false } as never);
        c.reset();
      } catch {
        /* */
      }
      // rebuild start from first move fenBefore
      return result.moves[0]?.fenBefore ?? new Chess().fen();
    }
    return result.moves[cursor - 1]?.fenAfter ?? new Chess().fen();
  },

  lastMoveAtCursor: () => {
    const { result, cursor } = get();
    if (!result || cursor <= 0) return null;
    const m = result.moves[cursor - 1];
    return m ? { from: m.from, to: m.to } : null;
  },

  arrowsAtCursor: () => {
    const { result, cursor, showBestArrow } = get();
    if (!result || !showBestArrow) return [];
    // arrows for the position we're viewing (before next move / after last)
    const move = result.moves[cursor] ?? result.moves[cursor - 1];
    if (!move?.bestMoveUci || move.bestMoveUci.length < 4) return [];
    const from = move.bestMoveUci.slice(0, 2);
    const to = move.bestMoveUci.slice(2, 4);
    // If viewing after a move, show best that was available before it
    const ref = result.moves[cursor] || null;
    if (ref?.bestMoveUci) {
      return [
        {
          from: ref.bestMoveUci.slice(0, 2),
          to: ref.bestMoveUci.slice(2, 4),
          color: "rgba(129, 182, 76, 0.85)",
        },
      ];
    }
    return [{ from, to, color: "rgba(129, 182, 76, 0.85)" }];
  },

  currentMove: () => {
    const { result, cursor } = get();
    if (!result || cursor <= 0) return null;
    return result.moves[cursor - 1] ?? null;
  },
}));

function formatCp(cp: number) {
  const p = (cp / 100).toFixed(2);
  return cp >= 0 ? `+${p}` : p;
}
