"use client";

import { useEffect, useRef } from "react";

export type ChessHotkeyHandlers = {
  onLeft?: () => void;
  onRight?: () => void;
  onHome?: () => void;
  onEnd?: () => void;
  onFlip?: () => void;
  onEscape?: () => void;
  /** f = flip already covered; extra letter keys */
  onKey?: (key: string) => void;
  enabled?: boolean;
};

/**
 * Global chess keyboard shortcuts (Lichess-style):
 * ← → seek, Home/End ends, f flip, Esc cancel
 */
export function useChessHotkeys(h: ChessHotkeyHandlers) {
  const ref = useRef(h);
  ref.current = h;

  useEffect(() => {
    if (h.enabled === false) return;
    const onKey = (e: KeyboardEvent) => {
      const handlers = ref.current;
      if (handlers.enabled === false) return;
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlers.onLeft?.();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handlers.onRight?.();
      } else if (e.key === "Home") {
        e.preventDefault();
        handlers.onHome?.();
      } else if (e.key === "End") {
        e.preventDefault();
        handlers.onEnd?.();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        handlers.onFlip?.();
      } else if (e.key === "Escape") {
        handlers.onEscape?.();
      } else {
        handlers.onKey?.(e.key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [h.enabled]);
}
