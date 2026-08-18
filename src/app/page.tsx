import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  Compass,
  Crosshair,
  GraduationCap,
  Route,
  Sparkles,
  Swords,
  Wrench,
} from "lucide-react";
import {
  HomeEmailCapture,
  HomeImportHub,
  HomeLoop,
} from "@/components/home/HomeClientWidgets";
import { homeGraphJsonLd, pageMeta } from "@/lib/seo";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME } from "@/lib/site";

export const metadata = pageMeta({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
  keywords: [
    "free chess analysis",
    "chess game review",
    "chess.com alternative analysis",
    "lichess game review free",
    "unlimited chess analysis",
  ],
});

const PRODUCTS = [
  {
    href: "/journey",
    title: "Your journey",
    body: "Learn → Play → Analyze → Improve → Compete → Prepare → Master. One loop from your games.",
    icon: Route,
  },
  {
    href: "/",
    title: "Free Game Review",
    body: "Fetch Chess.com / Lichess games or paste PGN. Full report with accuracy & move grades.",
    icon: Sparkles,
  },
  {
    href: "/puzzles",
    title: "Free Puzzles",
    body: "Daily, streak, storm, rush, and tactics from a live master-game feed. No paywall.",
    icon: GraduationCap,
  },
  {
    href: "/learn",
    title: "Learn",
    body: "Courses, tablebase endgames, opening repertoire, and Supercoach from your games.",
    icon: BookOpen,
  },
  {
    href: "/openings",
    title: "Opening Trainer",
    body: "Drill lines move-by-move and lock in your repertoire.",
    icon: BookOpen,
  },
  {
    href: "/tools/next-move",
    title: "What should I play next?",
    body: "Any legal move, auto opening name, Stockfish 18 reply — undo and branch freely.",
    icon: Compass,
  },
  {
    href: "/supercoach",
    title: "AI Supercoach",
    body: "Personalized plan from your games — modules that target real leaks.",
    icon: Brain,
  },
  {
    href: "/tools/analysis",
    title: "Analysis Board",
    body: "Step through positions, engine lines, explore variations.",
    icon: Wrench,
  },
  {
    href: "/scout",
    title: "Opponent Scout",
    body: "Oracle dossiers + shareable cards + Twin Bot — beyond plain review.",
    icon: Crosshair,
  },
];

const FAQS = [
  {
    q: "Is analysis really free and unlimited?",
    a: "Yes. No daily game cap and no premium wall on move grades, accuracy, or eval graphs. Sign-up is optional for streaks and saved usernames.",
  },
  {
    q: "What makes Aether different from other free tools?",
    a: "Import Chess.com, Lichess, or PGN for a full report, then go deeper with Scout, Twin Bot practice, live multiplayer, and a friends ladder — all free.",
  },
  {
    q: "What are Sigma / Clown grades?",
    a: "Report labels from best finds (Sigma) down to blunders (Clown), based on centipawn loss so you can scan quality at a glance.",
  },
  {
    q: "Do I need an account?",
    a: "Not to analyze. Account unlocks cloud identity, leaderboard friend codes, and streak recovery emails.",
  },
];

export default function HomePage() {
  const homeLd = homeGraphJsonLd(FAQS);
  return (
    <div className="space-y-14 sm:space-y-16 page-enter">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeLd) }}
      />
      {/* Import-first hero */}
      <section className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-3">
          <p className="text-sm font-semibold tracking-wide text-emerald-300">{SITE_NAME}</p>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">
            Official site · Free · Unlimited · No signup required to analyze
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-[1.1]">
            {HOME_TITLE}
          </h1>
          <p className="text-[var(--text-muted)] text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
            Instantly generate detailed reports from Chess.com, Lichess, or PGN — accuracy,
            opening ID, best & worst moves, and eval graph. Free unlimited review, plus Scout
            and Twin Bot on top.
          </p>
        </div>

        <HomeLoop />
        <HomeImportHub />

        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/journey" prefetch className="btn btn-secondary !text-sm">
            <Route size={16} />
            Your journey
          </Link>
          <Link href="/review" prefetch className="btn btn-secondary !text-sm">
            <Sparkles size={16} />
            Open Game Review
          </Link>
          <Link href="/scout" prefetch className="btn btn-secondary !text-sm">
            <Crosshair size={16} />
            Scout
          </Link>
          <Link href="/supercoach" prefetch={false} className="btn btn-ghost !text-sm">
            <Brain size={16} />
            Supercoach
          </Link>
          <Link href="/tools/next-move" prefetch className="btn btn-ghost !text-sm">
            <Compass size={16} />
            Next move
          </Link>
          <Link href="/play" className="btn btn-ghost !text-sm">
            <Swords size={16} />
            Play free
          </Link>
        </div>
      </section>

      {/* What report shows */}
      <section className="max-w-4xl mx-auto space-y-4">
        <h2 className="text-2xl font-semibold text-center">What your game report shows</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { t: "Accuracy %", d: "Overall performance for White & Black in one glance." },
            { t: "Move grades", d: "Sigma → Clown labels on every move from centipawn loss." },
            { t: "Eval graph", d: "Spot turning points and swings without scrolling PGN." },
            { t: "Best & worst", d: "Jump straight to critical moments and engine ideas." },
          ].map((c) => (
            <div key={c.t} className="panel p-4 space-y-1.5">
              <div className="font-semibold text-sm text-emerald-300">{c.t}</div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">{c.d}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {["Sigma", "Awesome", "Best", "Nice", "Theory", "Inaccuracy", "Mistake", "Clown"].map(
            (g) => (
              <span
                key={g}
                className={cnGrade(g)}
              >
                {g}
              </span>
            ),
          )}
        </div>
      </section>

      {/* Product grid */}
      <section className="space-y-4">
        <div className="section-title text-center">Products</div>
        <h2 className="text-2xl sm:text-3xl font-semibold text-center max-w-2xl mx-auto">
          Review, train, scout, and play — without a paywall
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {PRODUCTS.map((p) => (
            <Link key={p.href + p.title} href={p.href} className="panel panel-hover p-5 space-y-2 block">
              <p.icon size={20} className="text-emerald-400" />
              <div className="font-semibold">{p.title}</div>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{p.body}</p>
              <span className="text-xs text-amber-400 inline-flex items-center gap-1">
                Open <ArrowRight size={12} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Comparison strip */}
      <section className="panel p-6 sm:p-8 space-y-4 max-w-3xl mx-auto">
        <h2 className="text-xl font-semibold">Why players switch for free review</h2>
        <ul className="space-y-2 text-sm text-[var(--text-muted)]">
          {[
            "Chess.com free tier limits full game reviews — Aether does not.",
            "Import Chess.com, Lichess, or any PGN in one place.",
            "Browser-friendly analysis with accuracy + graded moves.",
            "Then Scout opponents and train Twin Bots — unique to Aether.",
            "See the full side-by-side vs Chess.com, Lichess, Aimchess, and Chessable.",
          ].map((t) => (
            <li key={t} className="flex gap-2">
              <Check size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              {t}
            </li>
          ))}
        </ul>
        <Link href="/compare" className="text-sm text-amber-400 hover:underline inline-block">
          Full comparison table →
        </Link>
      </section>

      <section className="max-w-xl mx-auto">
        <HomeEmailCapture />
      </section>

      <section className="max-w-2xl mx-auto space-y-4">
        <h2 className="text-xl font-semibold text-center">FAQ</h2>
        <div className="space-y-3">
          {FAQS.map((f) => (
            <details key={f.q} className="panel p-4 group">
              <summary className="font-medium cursor-pointer list-none flex justify-between gap-2">
                {f.q}
                <span className="text-[var(--text-dim)] group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="grid sm:grid-cols-3 gap-6 text-sm border-t border-white/5 pt-10">
        <div>
          <div className="section-title mb-2">Review</div>
          <ul className="space-y-1.5 text-[var(--text-muted)]">
            <li><Link href="/" className="hover:text-white">Game review</Link></li>
            <li><Link href="/analyze" className="hover:text-white">Analyze board</Link></li>
            <li><Link href="/tools" className="hover:text-white">All tools</Link></li>
            <li><Link href="/tools/next-move" className="hover:text-white">Next move</Link></li>
          </ul>
        </div>
        <div>
          <div className="section-title mb-2">Train</div>
          <ul className="space-y-1.5 text-[var(--text-muted)]">
            <li><Link href="/puzzles" className="hover:text-white">Puzzles</Link></li>
            <li><Link href="/learn" className="hover:text-white">Learn</Link></li>
            <li><Link href="/openings" className="hover:text-white">Opening trainer</Link></li>
            <li><Link href="/supercoach" className="hover:text-white">Supercoach</Link></li>
          </ul>
        </div>
        <div>
          <div className="section-title mb-2">Aether extras</div>
          <ul className="space-y-1.5 text-[var(--text-muted)]">
            <li><Link href="/journey" className="hover:text-white">Journey</Link></li>
            <li><Link href="/scout" className="hover:text-white">Scout</Link></li>
            <li><Link href="/play/live" className="hover:text-white">Live multiplayer</Link></li>
            <li><Link href="/news" className="hover:text-white">News</Link></li>
            <li><Link href="/blog" className="hover:text-white">Blog</Link></li>
            <li><Link href="/compare" className="hover:text-white">vs Chess.com</Link></li>
          </ul>
        </div>
      </footer>
    </div>
  );
}

function cnGrade(g: string) {
  const map: Record<string, string> = {
    Sigma: "grade-pill grade-sigma",
    Awesome: "grade-pill grade-awesome",
    Best: "grade-pill grade-best",
    Nice: "grade-pill grade-nice",
    Theory: "grade-pill grade-book",
    Inaccuracy: "grade-pill grade-inaccuracy",
    Mistake: "grade-pill grade-mistake",
    Clown: "grade-pill grade-clown",
  };
  return map[g] || "grade-pill grade-good";
}
