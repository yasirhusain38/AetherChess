import Link from "next/link";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chess Coaches on Aether",
  description:
    "Find a coach or run a student desk. Lessons use the same free review and DNA tools — coaching is human time, not a paywall on analysis.",
  path: "/coaches",
});

export default function CoachesPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      <header>
        <h1 className="text-3xl font-semibold">Coaching</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
          Marketplace payments are not wired. Today: publish a coach card (name, specialty,
          languages) and share assignment links into Review / Supercoach / Retry. Students keep
          every free tool.
        </p>
      </header>
      <div className="grid sm:grid-cols-2 gap-3">
        <Link href="/coaches/desk" className="panel panel-hover p-5 block space-y-1">
          <div className="font-semibold">Coach desk</div>
          <p className="text-sm text-[var(--text-muted)]">Students, assignments, notes.</p>
        </Link>
        <Link href="/academy" className="panel panel-hover p-5 block space-y-1">
          <div className="font-semibold">Academy / school</div>
          <p className="text-sm text-[var(--text-muted)]">Classes and rosters on this instance.</p>
        </Link>
      </div>
    </div>
  );
}
