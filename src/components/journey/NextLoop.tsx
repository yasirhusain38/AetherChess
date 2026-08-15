"use client";

import Link from "next/link";
import { GraduationCap, Route, Sparkles, Swords } from "lucide-react";

/** After a game or review — the one next step, not a dump of every product. */
export function NextLoop({
  mistakeCount = 0,
  reviewHref,
}: {
  mistakeCount?: number;
  reviewHref?: string;
}) {
  const retry = mistakeCount > 0;
  return (
    <div className="panel p-4 flex flex-wrap items-center gap-2">
      <div className="flex-1 min-w-[14rem] space-y-0.5">
        <div className="section-title">The loop</div>
        <p className="text-sm text-[var(--text-muted)]">
          {retry
            ? `${mistakeCount} position${mistakeCount === 1 ? "" : "s"} from this game belong in Retry — not a random puzzle pack.`
            : "Play → review → one drill. Journey tracks the rest from your vault."}
        </p>
      </div>
      {retry && (
        <Link href="/train/retry" className="btn btn-primary !text-xs !py-2">
          <GraduationCap size={14} />
          Retry mistakes
        </Link>
      )}
      {reviewHref && (
        <Link href={reviewHref} className="btn btn-secondary !text-xs !py-2">
          <Sparkles size={14} />
          Full review
        </Link>
      )}
      <Link href="/journey" className="btn btn-ghost !text-xs !py-2">
        <Route size={14} />
        Journey
      </Link>
      <Link href="/play" className="btn btn-ghost !text-xs !py-2">
        <Swords size={14} />
        Play again
      </Link>
    </div>
  );
}
