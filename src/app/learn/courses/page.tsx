import Link from "next/link";
import { COURSES } from "@/lib/learn/courses";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Free Chess Courses — Beginner to Advanced Pathways",
  description:
    "Interactive chess courses with a live board: checkmates, knight forks, rook endgames, and immortal-game ideas. Free, no signup.",
  path: "/learn/courses",
  keywords: ["free chess courses", "learn chess interactive", "chess lessons free"],
});

export default function CoursesIndexPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      <div>
        <Link href="/learn" className="text-xs text-amber-400 hover:underline">
          ← Learn
        </Link>
        <h1 className="text-3xl font-semibold mt-1">Skill pathways</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2">
          Click the correct move on the board. Progress is local — no paywall, no video wall.
        </p>
      </div>
      <div className="space-y-3">
        {COURSES.map((c) => (
          <Link
            key={c.slug}
            href={`/learn/courses/${c.slug}`}
            className="panel panel-hover p-5 block space-y-1"
          >
            <div className="text-[10px] uppercase text-[var(--text-dim)]">
              {c.level} · {c.minutes} min · {c.steps.length} positions
            </div>
            <h2 className="text-lg font-semibold">{c.title}</h2>
            <p className="text-sm text-[var(--text-muted)]">{c.blurb}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
