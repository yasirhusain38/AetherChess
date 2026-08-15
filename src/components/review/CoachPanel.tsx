"use client";

import { useState } from "react";
import { COACH_PROMPTS, groundedCoachAnswer, type CoachPrompt } from "@/lib/coach/groundedCoach";
import { useChessDna } from "@/lib/hooks/useChessDna";
import type { ReviewMove } from "@/lib/review/types";

export function CoachPanel({
  move,
  historySans,
}: {
  move: ReviewMove | null;
  historySans: string[];
}) {
  const [q, setQ] = useState<CoachPrompt>(COACH_PROMPTS[0]);
  const dna = useChessDna(40);
  const answer = groundedCoachAnswer(q, { move, historySans, dna });

  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#0f1318] p-3 space-y-2">
      <div className="text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-semibold">
        Aether coach — grounded in this ply
      </div>
      <div className="flex flex-wrap gap-1">
        {COACH_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            className={`chip !text-[10px] !py-0.5 ${q === p ? "chip-active" : ""}`}
            onClick={() => setQ(p)}
          >
            {p}
          </button>
        ))}
      </div>
      <p className="text-xs text-[var(--text-muted)] leading-relaxed">{answer}</p>
      <p className="text-[10px] text-[var(--text-dim)]">
        Answers cite eval, CPL, and the stored PV only. No invented opening traps.
      </p>
    </div>
  );
}
