"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Crosshair, Route, Sparkles, Swords, X } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { completeOnboarding, loadEngagement } from "@/lib/engagement";

export function OnboardingModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const e = loadEngagement();
    if (!e.onboardingDone) setOpen(true);
  }, []);

  if (!open) return null;

  const finish = (href?: string) => {
    completeOnboarding();
    setOpen(false);
    if (href) window.location.href = href;
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 cmdk-overlay">
      <button
        type="button"
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        aria-label="Close"
        onClick={() => finish()}
      />
      <div className="relative z-10 w-full max-w-md panel p-6 space-y-4 glow-ring cmdk-panel">
        <button
          type="button"
          className="absolute top-3 right-3 text-[var(--text-dim)] hover:text-white"
          onClick={() => finish()}
          aria-label="Dismiss onboarding"
        >
          <X size={18} />
        </button>
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12">
            <BrandMark size={48} className="h-12 w-12 rounded-2xl" />
          </div>
          <h2 className="text-xl font-semibold">Aether understands your chess</h2>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Not after a quiz. After games. Review one, scout the next opponent, or play — the model
            stays empty until then. No gifted XP. No fake streak.
          </p>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            className="w-full btn btn-primary justify-start"
            onClick={() => finish("/review")}
          >
            <Sparkles size={18} />
            Review my games
          </button>
          <button
            type="button"
            className="w-full btn btn-secondary justify-start"
            onClick={() => finish("/scout")}
          >
            <Crosshair size={18} />
            Scout my next opponent
          </button>
          <button
            type="button"
            className="w-full btn btn-ghost justify-start border border-white/10"
            onClick={() => finish("/play")}
          >
            <Swords size={18} />
            Play a game
          </button>
          <button
            type="button"
            className="w-full btn btn-ghost justify-start border border-white/10"
            onClick={() => finish("/journey")}
          >
            <Route size={18} />
            See the full journey
          </button>
        </div>

        <p className="text-[11px] text-center text-[var(--text-dim)]">
          Tip: <kbd className="px-1 border border-white/15 rounded">Ctrl+K</kbd> jumps anywhere.
          Streaks start the first day you actually show up.
        </p>
        <Link
          href="/signup"
          className="block text-center text-xs text-amber-400 hover:underline"
          onClick={() => finish()}
        >
          Create a free account so this vault is yours →
        </Link>
      </div>
    </div>
  );
}
