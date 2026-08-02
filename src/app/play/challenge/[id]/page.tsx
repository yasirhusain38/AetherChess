"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Swords, Loader2 } from "lucide-react";
import { getRatings, categoryFromTimeControl } from "@/lib/chess/rating";
import { useSettings } from "@/lib/hooks/useSettings";
import { formatRating } from "@/lib/utils";

type Challenge = {
  id: string;
  fromName: string;
  fromRating: number;
  timeControl: string;
  rated: boolean;
  message?: string;
  status: string;
  roomCode?: string;
  expiresAt: number;
};

export default function ChallengeAcceptPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { settings } = useSettings();
  const [ch, setCh] = useState<Challenge | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(settings.displayName || "Player");

  useEffect(() => {
    if (!id) return;
    void (async () => {
      try {
        const r = await fetch(`/api/mp/challenge?id=${id}`);
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Not found");
        setCh(d.challenge);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed");
      }
    })();
  }, [id]);

  const accept = async () => {
    if (!id) return;
    setBusy(true);
    setError(null);
    try {
      const rating =
        getRatings()[categoryFromTimeControl(ch?.timeControl || "5+0")].rating;
      const r = await fetch("/api/mp/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "accept",
          id,
          name,
          rating,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Accept failed");
      localStorage.setItem("aether.mp.playerId", d.joinerPlayerId);
      localStorage.setItem("aether.mp.roomId", d.room.id);
      router.push(`/play/live?code=${d.room.code}&joined=1`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  if (error && !ch) {
    return (
      <div className="panel p-8 max-w-md mx-auto text-center space-y-3">
        <h1 className="text-xl font-semibold">Challenge unavailable</h1>
        <p className="text-sm text-[var(--danger)]">{error}</p>
        <Link href="/play/live" className="btn btn-primary">
          Live lobby
        </Link>
      </div>
    );
  }

  if (!ch) {
    return (
      <div className="text-center py-16 text-[var(--text-dim)]">
        <Loader2 className="animate-spin inline" /> Loading challenge…
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto page-enter space-y-6 py-8">
      <div className="panel p-6 space-y-4 text-center">
        <Swords className="mx-auto text-emerald-400" size={36} />
        <div className="section-title">Direct challenge</div>
        <h1 className="text-2xl font-semibold">
          {ch.fromName}{" "}
          <span className="text-[var(--text-dim)] font-normal text-base">
            ({formatRating(ch.fromRating)})
          </span>
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          wants to play <strong className="text-white">{ch.timeControl}</strong>
          {ch.rated ? " rated" : " casual"}
        </p>
        {ch.message && (
          <p className="text-sm italic text-amber-200/90">&ldquo;{ch.message}&rdquo;</p>
        )}
        {ch.status === "expired" && (
          <p className="text-sm text-[var(--danger)]">This challenge has expired.</p>
        )}
        {ch.status === "open" && (
          <>
            <input
              className="input text-center"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={24}
              placeholder="Your name"
            />
            <button
              type="button"
              className="btn btn-primary w-full"
              disabled={busy}
              onClick={() => void accept()}
            >
              {busy ? "Joining…" : "Accept challenge"}
            </button>
          </>
        )}
        {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
        <Link href="/play/live" className="btn btn-ghost w-full !text-sm">
          Live lobby instead
        </Link>
      </div>
    </div>
  );
}
