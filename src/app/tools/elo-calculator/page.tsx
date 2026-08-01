"use client";

import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";

function expectedScore(ra: number, rb: number) {
  return 1 / (1 + Math.pow(10, (rb - ra) / 400));
}

function delta(ra: number, rb: number, score: number, k: number) {
  return Math.round(k * (score - expectedScore(ra, rb)));
}

export default function EloCalculatorPage() {
  const [you, setYou] = useState(1500);
  const [opp, setOpp] = useState(1500);
  const [k, setK] = useState(20);

  const rows = useMemo(() => {
    return [
      { label: "Win", score: 1, d: delta(you, opp, 1, k) },
      { label: "Draw", score: 0.5, d: delta(you, opp, 0.5, k) },
      { label: "Loss", score: 0, d: delta(you, opp, 0, k) },
    ];
  }, [you, opp, k]);

  const exp = expectedScore(you, opp);

  return (
    <div className="space-y-6 page-enter max-w-lg">
      <div>
        <div className="section-title flex items-center gap-2">
          <Calculator size={12} /> Elo calculator
        </div>
        <h1 className="text-2xl font-semibold mt-1">Estimate rating change</h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Classic FIDE-style expected score. Chessigma ships the same utility — useful before a
          tournament round.
        </p>
      </div>

      <div className="panel p-5 space-y-4">
        <label className="block space-y-1">
          <span className="text-xs text-[var(--text-dim)]">Your rating</span>
          <input
            type="number"
            className="input"
            value={you}
            onChange={(e) => setYou(Number(e.target.value) || 0)}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-[var(--text-dim)]">Opponent rating</span>
          <input
            type="number"
            className="input"
            value={opp}
            onChange={(e) => setOpp(Number(e.target.value) || 0)}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-[var(--text-dim)]">K-factor</span>
          <div className="flex flex-wrap gap-2">
            {[10, 20, 40].map((v) => (
              <button
                key={v}
                type="button"
                className={`chip ${k === v ? "chip-active" : ""}`}
                onClick={() => setK(v)}
              >
                K={v}
              </button>
            ))}
          </div>
        </label>

        <div className="glass rounded-xl p-3 text-sm">
          Expected score vs opponent:{" "}
          <span className="font-mono text-emerald-300">{(exp * 100).toFixed(1)}%</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {rows.map((r) => (
            <div key={r.label} className="panel p-3 text-center">
              <div className="text-[10px] uppercase text-[var(--text-dim)]">{r.label}</div>
              <div
                className={`font-mono text-xl font-semibold mt-1 ${
                  r.d > 0 ? "text-emerald-400" : r.d < 0 ? "text-[var(--danger)]" : "text-white"
                }`}
              >
                {r.d > 0 ? `+${r.d}` : r.d}
              </div>
              <div className="text-[11px] text-[var(--text-dim)] font-mono">
                → {you + r.d}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
