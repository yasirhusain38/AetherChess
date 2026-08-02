"use client";

import { useEffect, useState } from "react";

/**
 * Client-side query params without useSearchParams / Suspense.
 * Avoids infinite "Loading…" fallbacks for crawlers and first paint.
 * Values are null on SSR, then populated after mount.
 */
export function useQueryParams() {
  const [params, setParams] = useState<URLSearchParams>(() => new URLSearchParams());

  useEffect(() => {
    const read = () => setParams(new URLSearchParams(window.location.search));
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  return {
    get: (key: string) => params.get(key),
    params,
  };
}
