import Link from "next/link";
import { Brain, Cpu, Sparkles } from "lucide-react";
import { ML_USAGE } from "@/lib/ml/sites";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "How Aether’s On-Device Engine Thinks",
  description:
    "Honest look at Aether’s browser neural eval, policy prior, Twin style DNA, and Stockfish WASM — no fake cloud GPU claims.",
  path: "/intelligence/engine",
  keywords: ["chess neural network", "stockfish wasm", "ai chess bot"],
});

export default function EngineExplainerPage() {
  return (
    <div className="space-y-8 page-enter max-w-3xl">
      <div>
        <Link href="/intelligence" className="text-xs text-amber-400 hover:underline">
          ← Chess DNA
        </Link>
        <h1 className="text-3xl font-semibold mt-1">ML & engine stack</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
          Aether runs a lightweight neural evaluator (feature MLP) plus a move policy prior in the
          browser. Stockfish 18 WASM powers deep Game Review. There is no cloud GPU on the free
          site — we do not pretend otherwise.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <div className="panel p-4 space-y-1">
          <Cpu className="text-amber-400" size={18} />
          <div className="font-semibold text-sm">Neural eval</div>
          <p className="text-xs text-[var(--text-muted)]">
            Feature MLP blends material, mobility, king safety, pawns, center.
          </p>
        </div>
        <div className="panel p-4 space-y-1">
          <Sparkles className="text-emerald-400" size={18} />
          <div className="font-semibold text-sm">Policy prior</div>
          <p className="text-xs text-[var(--text-muted)]">
            Softmax ranking so search looks at good moves first.
          </p>
        </div>
        <div className="panel p-4 space-y-1">
          <Brain className="text-sky-400" size={18} />
          <div className="font-semibold text-sm">Style DNA</div>
          <p className="text-xs text-[var(--text-muted)]">
            Twin bots embed aggression / solidity from repertoire stats.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Where it&apos;s used</h2>
        {ML_USAGE.map((m) => (
          <Link
            key={m.id}
            href={m.path.startsWith("/") ? m.path.split(" ")[0] : "/play"}
            className="panel panel-hover p-4 block space-y-1"
          >
            <div className="font-semibold text-sm text-emerald-200">{m.title}</div>
            <div className="text-[11px] text-amber-400/90 font-mono">{m.path}</div>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">{m.how}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
