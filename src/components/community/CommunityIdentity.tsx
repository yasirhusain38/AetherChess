"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useStorageEpoch } from "@/lib/hooks/useClientStorage";
import { getStats, listGames } from "@/lib/storage";
import { lsGet } from "@/lib/storage/scope";

/** Honest local community identity — never invents a crowd. */
export function CommunityIdentity() {
  const epoch = useStorageEpoch();
  const { data: session } = useSession();
  const snap = useMemo(() => {
    void epoch;
    if (typeof window === "undefined") {
      return { games: 0, slug: null as string | null, code: null as string | null, played: 0 };
    }
    return {
      games: listGames().length,
      slug: lsGet("aether.publicSlug"),
      code: lsGet("aether.friendCode"),
      played: getStats().gamesPlayed,
    };
  }, [epoch]);

  return (
    <div className="panel p-5 space-y-3">
      <div className="section-title">On this device</div>
      <p className="text-sm text-[var(--text-muted)]">
        {session?.user
          ? `Signed in as ${session.user.name || session.user.email}.`
          : "Guest vault — sign in so this identity is yours."}{" "}
        {snap.games} game{snap.games === 1 ? "" : "s"} in the library
        {snap.played ? ` · ${snap.played} recorded results` : ""}.
      </p>
      <div className="flex flex-wrap gap-2">
        {snap.slug ? (
          <Link href={`/u/${snap.slug}`} className="btn btn-secondary !text-xs">
            Public profile
          </Link>
        ) : (
          <Link href="/profile" className="btn btn-secondary !text-xs">
            Publish a profile
          </Link>
        )}
        {snap.code ? (
          <Link href="/leaderboard" className="btn btn-ghost !text-xs font-mono">
            Code {snap.code}
          </Link>
        ) : (
          <Link href="/leaderboard" className="btn btn-ghost !text-xs">
            Get a friend code
          </Link>
        )}
        <Link href="/feed" className="btn btn-ghost !text-xs">
          Feed
        </Link>
      </div>
    </div>
  );
}
