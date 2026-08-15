"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type CaseRow = {
  id: string;
  subject: string;
  status: string;
  assessment: { risk: string; score: number; signals: { kind: string; note: string }[] };
  notes: string[];
};

export default function FairPlayPage() {
  const [cases, setCases] = useState<CaseRow[]>([]);
  const [note, setNote] = useState("");

  const load = async () => {
    const r = await fetch("/api/fairplay");
    const d = await r.json();
    setCases(d.cases || []);
  };

  useEffect(() => {
    void load();
  }, []);

  const setStatus = async (id: string, status: string) => {
    await fetch("/api/fairplay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update", id, status, note }),
    });
    setNote("");
    await load();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 page-enter">
      <header>
        <div className="section-title">Internal</div>
        <h1 className="text-3xl font-semibold mt-1">Fair-play review</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
          Signals only. This page is not a public shame board. No account is labeled a cheater from
          a single statistic. Two reviewers before any restriction.
        </p>
      </header>
      <textarea
        className="input min-h-[60px] text-sm"
        placeholder="Reviewer note (optional)…"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      {cases.length === 0 && (
        <p className="text-sm text-[var(--text-dim)]">No open cases. Review stays empty until a signal fires.</p>
      )}
      <ul className="space-y-3">
        {cases.map((c) => (
          <li key={c.id} className="panel p-4 space-y-2">
            <div className="flex justify-between gap-2 text-sm">
              <span className="font-medium">{c.subject}</span>
              <span className="font-mono text-xs text-amber-300">
                {c.assessment.risk} · {c.assessment.score}
              </span>
            </div>
            <ul className="text-xs text-[var(--text-muted)] space-y-1">
              {c.assessment.signals.map((s) => (
                <li key={s.kind}>{s.note}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              {["watching", "cleared", "restricted", "appealed"].map((s) => (
                <button
                  key={s}
                  type="button"
                  className="btn btn-ghost !text-xs !py-1"
                  onClick={() => void setStatus(c.id, s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <Link href="/moderation" className="text-xs text-amber-400 hover:underline">
        User reports →
      </Link>
    </div>
  );
}
