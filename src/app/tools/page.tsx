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
  title: "Free Chess Tools",
  description:
    "Analysis board, board editor, next-move calculator, Elo calculator, and opening trainer — free browser chess utilities.",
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
    title: "What should I play next?",
    body: "Any legal move, auto opening name, Stockfish 18 reply, undo/redo.",
  },
  {
    href: "/learn/endgames",
    icon: Compass,
    title: "Endgame tablebase",
    body: "Syzygy WDL / DTZ lookup on theoretical positions.",
  },
  {
    href: "/review",
    icon: Sparkles,
    title: "Image / PGN import",
    body: "Photo-to-board, Chess.com, Lichess, or PGN into Game Review.",
  },
  {
    href: "/tools/fen",
    icon: Compass,
    title: "FEN tool",
    body: "Paste a FEN, preview, jump to review.",
  },
  {
    href: "/tools/image",
    icon: LayoutGrid,
    title: "Image → board",
    body: "Screenshot or diagram to FEN (on-device).",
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
    href: "/review",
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
          Analysis board, editor, calculators, and more — free
          forever on Aether.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {TOOLS.map((t) => (
          <Link key={t.title} href={t.href} className="panel panel-hover p-5 space-y-2 block">
            <t.icon size={20} className="text-emerald-400" />
            <div className="font-semibold">{t.title}</div>
            <p className="text-sm text-[var(--text-muted)]">{t.body}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
