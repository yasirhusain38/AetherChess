import Link from "next/link";
import { Check } from "lucide-react";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Aether Pricing — Core Chess Stays Free",
  description:
    "Free forever: play, puzzles, game review, Scout, Twin, DNA. Pro is speed and classrooms — never a wall on learning from your own games.",
  path: "/pricing",
  keywords: ["aether chess pricing", "free chess analysis", "chess coach platform"],
});

const FREE = [
  "Play bots, Twin, live rooms, daily",
  "Unlimited Game Review (Stockfish in your browser)",
  "Puzzles, Storm, Rush, retry queue",
  "Chess DNA + Supercoach daily plan",
  "Opponent Scout + Twin ladder",
  "Explorer, tablebase, studies, public profile",
];

const PRO = [
  "Deeper cloud analysis when we run it (not required for grades)",
  "Priority engine queue / MultiPV packs",
  "Classroom seats and assignment reports",
  "Custom board cosmetics",
];

const COACH = [
  "Student roster and assignments",
  "Shared studies + progress",
  "Fair-play notes on student games (internal)",
];

const ORG = [
  "Schools, clubs, academies",
  "Tournament administration",
  "SSO / roster import (when Postgres lands)",
];

export default function PricingPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 page-enter">
      <header className="space-y-2">
        <div className="section-title">Plans</div>
        <h1 className="text-3xl sm:text-4xl font-semibold">Core chess is free</h1>
        <p className="text-[var(--text-muted)] max-w-2xl leading-relaxed">
          We will not put a daily wall on review, puzzles, Scout, or Twin. Paid tiers are speed,
          classrooms, and cosmetics — oxygen stays free.
        </p>
      </header>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Tier name="Free" price="$0" items={FREE} cta="Start" href="/review" highlight />
        <Tier name="Pro" price="$5/mo" items={PRO} cta="Stay on Free" href="/compare" />
        <Tier name="Coach" price="$15/mo" items={COACH} cta="Coach desk" href="/coaches" />
        <Tier name="Organization" price="Talk" items={ORG} cta="Academy" href="/academy" />
      </div>
    </div>
  );
}

function Tier({
  name,
  price,
  items,
  cta,
  href,
  highlight,
}: {
  name: string;
  price: string;
  items: string[];
  cta: string;
  href: string;
  highlight?: boolean;
}) {
  return (
    <div className={`panel p-5 space-y-3 ${highlight ? "ring-1 ring-emerald-400/40" : ""}`}>
      <div className="text-[10px] uppercase text-[var(--text-dim)]">{name}</div>
      <div className="text-2xl font-semibold">{price}</div>
      <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
        {items.map((i) => (
          <li key={i} className="flex gap-1.5">
            <Check size={12} className="text-emerald-400 shrink-0 mt-0.5" />
            {i}
          </li>
        ))}
      </ul>
      <Link href={href} className={`btn !text-sm w-full ${highlight ? "btn-primary" : "btn-secondary"}`}>
        {cta}
      </Link>
    </div>
  );
}
