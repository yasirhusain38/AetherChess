import Link from "next/link";
import {
  BookOpen,
  Calculator,
  Compass,
  LayoutGrid,
  Sparkles,
  Wrench,
} from "lucide-react";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Free Chess Tools | Aether",
  description:
    "Analysis board, board editor, next-move calculator, Elo calculator, and opening trainer — free Chessigma-style tools.",
  path: "/tools",
  keywords: ["chess analysis board", "chess board editor", "elo calculator", "next move chess"],
});

const TOOLS = [
  {
    href: "/tools/analysis",
    icon: Sparkles,
    title: "Analysis board",
    body: "Load any PGN or FEN, step moves, toggle engine lines.",
  },
  {
    href: "/tools/editor",
    icon: LayoutGrid,
    title: "Board editor",
    body: "Set up any position, copy FEN, jump to analysis.",
  },
  {
    href: "/tools/next-move",
    icon: Compass,
    title: "Next move calculator",
    body: "Paste a FEN and get the engine best move in seconds.",
  },
  {
    href: "/tools/elo-calculator",
    icon: Calculator,
    title: "Elo calculator",
    body: "Estimate rating change after a win, draw, or loss.",
  },
  {
    href: "/openings",
    icon: BookOpen,
    title: "Opening trainer",
    body: "Drill repertoire lines move-by-move.",
  },
  {
    href: "/analyze",
    icon: Wrench,
    title: "Full game review",
    body: "Accuracy, Sigma→Clown grades, eval graph, critical timeline.",
  },
];

export default function ToolsPage() {
  return (
    <div className="space-y-8 page-enter max-w-4xl">
      <div>
        <div className="section-title">Tools</div>
        <h1 className="text-3xl font-semibold mt-1">Free chess utilities</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2 max-w-xl">
          The same tool belt Chessigma surfaces under Tools — analysis, editor, calculators — free
          forever on Aether.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {TOOLS.map((t) => (
          <Link key={t.href} href={t.href} className="panel panel-hover p-5 space-y-2 block">
            <t.icon size={20} className="text-emerald-400" />
            <div className="font-semibold">{t.title}</div>
            <p className="text-sm text-[var(--text-muted)]">{t.body}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
