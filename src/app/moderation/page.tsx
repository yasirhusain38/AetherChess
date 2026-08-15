"use client";

import { useEffect, useState } from "react";
import { useSettings } from "@/lib/hooks/useSettings";

type Report = {
  id: string;
  kind: string;
  reporter: string;
  target: string;
  detail: string;
  status: string;
};

export default function ModerationPage() {
  const { settings } = useSettings();
  const [reports, setReports] = useState<Report[]>([]);
  const [target, setTarget] = useState("");
  const [detail, setDetail] = useState("");
  const [kind, setKind] = useState("harassment");

  const load = async () => {
    const r = await fetch("/api/moderation");
    const d = await r.json();
    setReports(d.reports || []);
  };

  useEffect(() => {
    void load();
  }, []);

  const submit = async () => {
    await fetch("/api/moderation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind,
        target,
        detail,
        reporter: settings.displayName || "anon",
      }),
    });
    setDetail("");
    await load();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 page-enter">
      <header>
        <h1 className="text-3xl font-semibold">Report & moderation</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2">
          File a report. Staff set status. Appeals = status &quot;appealed&quot;. Blocking remains
          local on Messages. No public hangings.
        </p>
      </header>
      <div className="panel p-4 space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {["spam", "harassment", "cheat", "impersonation", "other"].map((k) => (
            <button
              key={k}
              type="button"
              className={`chip !text-xs ${kind === k ? "chip-active" : ""}`}
              onClick={() => setKind(k)}
            >
              {k}
            </button>
          ))}
        </div>
        <input
          className="input"
          placeholder="Display name or handle"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
        />
        <textarea
          className="input min-h-[80px]"
          placeholder="What happened — facts, not insults."
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
        />
        <button type="button" className="btn btn-primary !text-sm" onClick={() => void submit()}>
          Submit report
        </button>
      </div>
      <ul className="space-y-2">
        {reports.map((r) => (
          <li key={r.id} className="panel p-3 text-sm flex justify-between gap-2">
            <div>
              <div className="font-medium">
                {r.kind} → {r.target}
              </div>
              <p className="text-xs text-[var(--text-muted)]">{r.detail}</p>
            </div>
            <div className="flex flex-col gap-1">
              {["reviewing", "actioned", "dismissed", "appealed"].map((s) => (
                <button
                  key={s}
                  type="button"
                  className="text-[10px] text-amber-300"
                  onClick={() =>
                    void fetch("/api/moderation", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ action: "status", id: r.id, status: s }),
                    }).then(load)
                  }
                >
                  {s}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
