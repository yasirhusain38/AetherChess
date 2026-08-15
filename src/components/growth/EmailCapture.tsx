"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { loadEngagement } from "@/lib/engagement";
import { lsGet } from "@/lib/storage/scope";

export function EmailCapture({ compact }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const eng = loadEngagement();
      const code = lsGet("aether.friendCode") || undefined;
      const r = await fetch("/api/email/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name: eng ? undefined : undefined,
          streak: eng.streak,
          friendCode: code,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Failed");
      setStatus("You’re in. We’ll only nudge for streak recovery — not spam.");
      setEmail("");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={compact ? "" : "panel p-5 space-y-3"}>
      {!compact && (
        <>
          <div className="section-title flex items-center gap-2">
            <Mail size={12} /> Streak recovery emails
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            Get a gentle push when your streak is about to die — classic loss-aversion, used for
            good.
          </p>
        </>
      )}
      <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          required
          className="input"
          placeholder="you@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="btn btn-primary shrink-0" disabled={loading}>
          {loading ? "…" : "Protect my streak"}
        </button>
      </form>
      {status && <p className="text-xs text-amber-300">{status}</p>}
    </div>
  );
}
