import Link from "next/link";
import { Brain, Cpu, Sparkles } from "lucide-react";
import { ML_USAGE } from "@/lib/ml/sites";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "AI & Machine Learning on Aether",
  description:
    "Where neural evaluation, style DNA, and learning systems power bots, review, scout, and coach.",
  path: "/intelligence",
  keywords: ["chess neural network", "AI chess bot", "machine learning chess"],
});

export default function IntelligencePage() {
  return (
    <div className="space-y-8 page-enter max-w-3xl">
      <div>
        <div className="section-title flex items-center gap-2">
          <Brain size={12} className="text-emerald-400" /> Intelligence
        </div>
        <h1 className="text-3xl font-semibold mt-1">ML & deep-learning style systems</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
          Aether runs a lightweight neural evaluator (32→48→24→1 MLP over chess features) plus a
          move policy prior for search ordering — pure browser JS, no server GPU required. Stockfish
          18 WASM still powers deep Game Review when you want full engine depth.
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
            Softmax ranking of candidates so alpha-beta looks at good moves first.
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
        <h2 className="text-lg font-semibold">Where it&apos;s used on the site</h2>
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

      <div className="panel p-5 text-sm text-[var(--text-muted)] space-y-2">
        <div className="font-semibold text-white">What this is (honest)</div>
        <p>
          Not a multi-billion-parameter cloud model. It&apos;s an on-device neural-style stack:
          engineered features + trained-structure weights + search — the same design pattern as
          modern engines (NNUE-like), sized for free web clients.
        </p>
        <p>
          Next upgrades when you want: real NNUE weights, train on your game DB, cloud inference for
          Supercoach.
        </p>
        <Link href="/play" className="btn btn-primary !text-sm inline-flex mt-2">
          Play an ML-boosted bot
        </Link>
      </div>
    </div>
  );
}
