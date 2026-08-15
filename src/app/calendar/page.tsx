import Link from "next/link";
import { CALENDAR } from "@/lib/events/calendar";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chess Calendar — FIDE References & Aether Events",
  description:
    "A curated chess calendar: FIDE-cycle references, Aether arenas, and online events. Not a live FIDE results feed.",
  path: "/calendar",
  keywords: ["chess calendar", "fide events", "online chess tournament"],
});

export default function CalendarPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      <header>
        <div className="section-title">Events</div>
        <h1 className="text-3xl font-semibold mt-1">Chess calendar</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2">
          Official pairings live on FIDE / organizer sites. Aether lists dates you can prepare for
          with Scout and Review.
        </p>
      </header>
      <ul className="space-y-3">
        {CALENDAR.map((e) => (
          <li key={e.id} className="panel p-4 space-y-2">
            <div className="text-[10px] uppercase text-[var(--text-dim)]">
              {e.kind} · {e.start} → {e.end} · {e.location}
            </div>
            <h2 className="font-semibold">{e.name}</h2>
            <p className="text-sm text-[var(--text-muted)]">{e.note}</p>
            <div className="flex flex-wrap gap-2">
              {e.href && (
                <Link href={e.href} className="text-xs text-amber-400 hover:underline">
                  Open →
                </Link>
              )}
              <Link href="/scout" className="text-xs text-[var(--text-muted)] hover:text-white">
                Scout an opponent
              </Link>
              <Link href="/review" className="text-xs text-[var(--text-muted)] hover:text-white">
                Review prep games
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
