"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { bindOwner } from "@/lib/storage/scope";
import { bumpStorageEpoch } from "@/lib/storage";

/**
 * Bind the local vault to the signed-in user once the session is known.
 * Guest data is claimed on first login if the user vault is empty.
 */
export function IdentityBinder() {
  const { data, status } = useSession();
  const last = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (status === "loading") return;
    const id = data?.user?.id || null;
    if (last.current === id) return;
    last.current = id;
    const result = bindOwner(id);
    if (result.prev !== result.next || result.migrated > 0) {
      bumpStorageEpoch();
      try {
        window.dispatchEvent(new Event("aether-engagement"));
      } catch {
        /* ignore */
      }
    }
  }, [data?.user?.id, status]);

  return null;
}
