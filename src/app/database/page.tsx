import Link from "next/link";
import { Database } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { PersonalOpenings } from "@/components/openings/PersonalOpenings";

export const metadata = pageMeta({
  title: "Chess Database — Masters Explorer + My Games",
  description:
    "Search master games via the Lichess masters explorer and your own PGN library. No huge database is downloaded into the browser.",
  path: "/database",
  keywords: ["chess database", "master games search", "eco chess search"],
});

export default function DatabaseHubPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      <header>
        <div className="section-title">Database</div>
        <h1 className="text-3xl font-semibold mt-1 flex items-center gap-2">
          <Database className="text-emerald-400" />
          Games, indexed at the source
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
          Aether does not ship a 10-million-game file to your laptop. Master search uses the Lichess
          explorer API (player, year, rating, position). Your own games stay in My Games with tags
          and folders.
        </p>
      </header>
      <PersonalOpenings />

      <div className="grid sm:grid-cols-2 gap-3">
        <Link href="/explore" className="panel panel-hover p-5 space-y-2 block">
          <div className="font-semibold">Master / Lichess explorer</div>
          <p className="text-sm text-[var(--text-muted)]">
            Position, ECO, rating, year, player. Win/draw/loss and average rating per move.
          </p>
        </Link>
        <Link href="/games" className="panel panel-hover p-5 space-y-2 block">
          <div className="font-semibold">My Games</div>
          <p className="text-sm text-[var(--text-muted)]">
            Search, folders, tags, favorites, auto-org (wins/losses/messy/clean), export PGN.
          </p>
        </Link>
        <Link href="/explore" className="panel panel-hover p-5 space-y-2 block">
          <div className="font-semibold">Personal opening explorer</div>
          <p className="text-sm text-[var(--text-muted)]">
            Switch the explorer to “My games” — repertoire, deviations, loss spots.
          </p>
        </Link>
        <Link href="/review" className="panel panel-hover p-5 space-y-2 block">
          <div className="font-semibold">Batch import + review</div>
          <p className="text-sm text-[var(--text-muted)]">
            Pull Chess.com / Lichess archives, then review. Analysis stays on-device.
          </p>
        </Link>
      </div>
    </div>
  );
}
