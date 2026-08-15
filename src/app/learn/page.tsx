import Link from "next/link";
import {
  BookOpen,
  Brain,
  Compass,
  GraduationCap,
  Landmark,
  Sparkles,
} from "lucide-react";

const CARDS = [
  {
    href: "/learn/endgames",
    title: "Endgame trainer",
    body: "Lucena, Philidor, opposition, basic mates — plus live Syzygy tablebase lookup.",
    icon: Landmark,
  },
  {
    href: "/openings",
    title: "Opening trainer",
    body: "Drill book lines. Save a repertoire and review with spaced repetition.",
    icon: BookOpen,
  },
  {
    href: "/explore",
    title: "Opening explorer",
    body: "Master + Lichess stats, rating and time-control filters, player explorer.",
    icon: Compass,
  },
  {
    href: "/puzzles",
    title: "Tactics",
    body: "Daily puzzle, streak, storm, rush, and puzzles harvested from your games.",
    icon: GraduationCap,
  },
  {
    href: "/journey",
    title: "Your journey",
    body: "See Learn → Play → Analyze → Improve as one loop. Status comes from your games, not a quiz.",
    icon: Brain,
  },
  {
    href: "/supercoach",
    title: "Supercoach",
    body: "Weakness dashboard from your real games. A living plan, not a generic course.",
    icon: Brain,
  },
  {
    href: "/learn/courses",
    title: "Skill pathways",
    body: "Beginner → club: interactive boards for mates, tactics, and famous games.",
    icon: Sparkles,
  },
];

export default function LearnHubPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 page-enter">
      <header className="space-y-2">
        <div className="section-title">Learn</div>
        <h1 className="text-3xl sm:text-4xl font-semibold">Chess school, no paywall</h1>
        <p className="text-[var(--text-muted)] max-w-2xl leading-relaxed">
          Courses, tablebases, openings, and a coach that reads <em>your</em> PGN. Everything here
          is free — the same loop as paid sites, without the wall.
        </p>
      </header>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {CARDS.map((c) => (
          <Link key={c.href} href={c.href} className="panel panel-hover p-5 space-y-2 block">
            <c.icon size={20} className="text-emerald-400" />
            <div className="font-semibold">{c.title}</div>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">{c.body}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
