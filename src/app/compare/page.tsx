import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { faqJsonLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Aether vs Chess.com vs Lichess vs Aimchess vs Chessable",
  description:
    "2026 comparison: unlimited game review, Scout, Twin Bot, opening explorer, and paywalls. Why players add Aether next to Chess.com, Lichess, Aimchess, or Chessable.",
  path: "/compare",
  keywords: [
    "chess.com vs lichess vs aether",
    "aimchess alternative",
    "chessable alternative",
    "chessigma alternative",
    "free unlimited chess analysis",
    "best free chess website 2026",
  ],
});

const ROWS: { feature: string; aether: string; chesscom: string; lichess: string }[] = [
  {
    feature: "Unlimited game review",
    aether: "Yes — free",
    chesscom: "Capped on free",
    lichess: "Yes — free",
  },
  {
    feature: "Opponent Scout dossiers",
    aether: "Yes — Ultra + share cards",
    chesscom: "Limited / paid tools",
    lichess: "Insights, not dossiers",
  },
  {
    feature: "Twin Bot (clone style)",
    aether: "Yes + private ladder",
    chesscom: "No",
    lichess: "No",
  },
  {
    feature: "Statistical opening explorer",
    aether: "Yes (Lichess DB + filters)",
    chesscom: "Explorer (gated depth)",
    lichess: "Yes — excellent",
  },
  {
    feature: "Puzzles from your mistakes",
    aether: "Yes — free queue + rating",
    chesscom: "Paid-ish / limited",
    lichess: "Puzzle dashboard",
  },
  {
    feature: "Photo / screenshot import",
    aether: "Yes → Review",
    chesscom: "No native",
    lichess: "No native",
  },
  {
    feature: "Live + daily play",
    aether: "Rooms + correspondence",
    chesscom: "Huge pools",
    lichess: "Huge pools",
  },
  {
    feature: "Weakness dashboard",
    aether: "Supercoach — free",
    chesscom: "Lessons / paid plans",
    lichess: "Insights, DIY",
  },
];

const SPECIALISTS = [
  {
    name: "Aimchess",
    href: "/blog/aimchess-alternative-free",
    take: "Great at “train from your games.” Aether keeps that loop free: review → personal puzzles → Supercoach, plus Scout and Twin.",
  },
  {
    name: "Chessable",
    href: "/blog/chessable-alternative-free",
    take: "Best paid spaced-repetition courses. Aether is the free drill + live explorer + “did I leave book?” half of opening work.",
  },
  {
    name: "Chessigma",
    href: "/blog/chessigma-style-free-game-review",
    take: "Unlimited browser review proved the demand. Aether adds Scout, Twin Bot, and a full play/train OS around that spine.",
  },
];

const FAQS = [
  {
    q: "Do I have to leave Chess.com or Lichess?",
    a: "No. Keep rated pools where your friends are. Use Aether for unlimited review, Scout, Twin Bots, and personal puzzles.",
  },
  {
    q: "Is game review actually unlimited?",
    a: "Yes. Accuracy, grades, and eval graphs are not behind a daily wall. Sign-up is optional.",
  },
  {
    q: "How is Aether different from Aimchess?",
    a: "Same idea — train from your leaks — without a subscription on the diagnosis. Aether also lets you scout the next opponent and play their Twin.",
  },
  {
    q: "Should I cancel Chessable?",
    a: "Only if you never wanted authored courses. Keep MoveTrainer books you like; drill and check live stats on Aether for free.",
  },
];

export default function ComparePage() {
  const faqLd = faqJsonLd(FAQS);
  return (
    <div className="max-w-4xl mx-auto space-y-8 page-enter">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <header className="space-y-3">
        <div className="section-title">Compare</div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          Aether vs Chess.com vs Lichess
        </h1>
        <p className="text-[var(--text-muted)] max-w-2xl leading-relaxed">
          Keep your rated pool where your friends are. Use Aether for the free tools those sites
          gate — unlimited review, Scout, Twin Bots, and personal puzzles.
        </p>
      </header>

      <div className="overflow-x-auto panel">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase text-[var(--text-dim)] border-b border-white/10">
              <th className="p-3">Feature</th>
              <th className="p-3 text-emerald-300">Aether</th>
              <th className="p-3">Chess.com</th>
              <th className="p-3">Lichess</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.feature} className="border-t border-white/5">
                <td className="p-3 font-medium">{r.feature}</td>
                <td className="p-3 text-emerald-200">{r.aether}</td>
                <td className="p-3 text-[var(--text-muted)]">{r.chesscom}</td>
                <td className="p-3 text-[var(--text-muted)]">{r.lichess}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">vs Aimchess, Chessable, and Chessigma</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {SPECIALISTS.map((s) => (
            <Link key={s.name} href={s.href} className="panel panel-hover p-4 space-y-2 block">
              <div className="font-semibold text-emerald-300">{s.name}</div>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{s.take}</p>
              <span className="text-xs text-amber-400">Read the guide →</span>
            </Link>
          ))}
        </div>
      </section>

      <ul className="space-y-2 text-sm text-[var(--text-muted)]">
        <li className="flex gap-2">
          <Check size={16} className="text-emerald-400 shrink-0 mt-0.5" />
          Review and Scout are free with no daily analysis wall.
        </li>
        <li className="flex gap-2">
          <Minus size={16} className="text-[var(--text-dim)] shrink-0 mt-0.5" />
          Aether’s live pool is smaller — dual-home if you want huge matchmaking.
        </li>
      </ul>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">FAQ</h2>
        {FAQS.map((f) => (
          <details key={f.q} className="panel p-4">
            <summary className="font-medium cursor-pointer">{f.q}</summary>
            <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">{f.a}</p>
          </details>
        ))}
      </section>

      <div className="flex flex-wrap gap-2">
        <Link href="/review" className="btn btn-primary">
          Free game review
        </Link>
        <Link href="/scout" className="btn btn-secondary">
          Scout an opponent
        </Link>
        <Link href="/blog/chess-com-vs-lichess-vs-aether" className="btn btn-ghost">
          Longer write-up
        </Link>
      </div>
    </div>
  );
}
