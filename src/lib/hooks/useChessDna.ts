"use client";

import { useEffect, useState } from "react";
import { buildChessDna, type ChessDna } from "@/lib/intelligence/chessDna";
import { useStorageEpoch } from "@/lib/hooks/useClientStorage";

/**
 * Build Chess DNA after first paint so journey / intelligence / home never freeze
 * the tab classifying a vault of games on render.
 */
export function useChessDna(maxGames = 40): ChessDna | null {
  const epoch = useStorageEpoch();
  const [dna, setDna] = useState<ChessDna | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      try {
        setDna(buildChessDna(maxGames));
      } catch {
        if (!cancelled) setDna(null);
      }
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(run, { timeout: 240 });
      return () => {
        cancelled = true;
        w.cancelIdleCallback?.(id);
      };
    }
    const t = window.setTimeout(run, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [epoch, maxGames]);

  return dna;
}
