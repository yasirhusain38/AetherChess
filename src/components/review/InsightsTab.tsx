"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { GameReviewResult } from "@/lib/review/types";
import { analyzeTimeUsage } from "@/lib/review/timeIntel";

export function InsightsTab({ result }: { result: GameReviewResult }) {
  const evalData = result.evalGraph.map((cp, i) => ({
    ply: i,
    eval: Math.max(-10, Math.min(10, cp / 100)),
    raw: cp,
  }));

  const accData = result.moves.map((m, i) => ({
    ply: i + 1,
    accuracy: Math.max(0, 100 - m.cpl * 0.35),
    cpl: m.cpl,
    blunder: m.grade === "clown" || m.grade === "bad" || m.grade === "miss" ? 1 : 0,
    san: m.san,
  }));

  const timeData = result.moves.map((m, i) => ({
    ply: i + 1,
    time: Math.round((m.timeSpentMs || 0) / 100) / 10,
    color: m.color,
  }));

  const stand = [
    { name: "Accuracy", w: result.white.accuracy, b: result.black.accuracy },
    { name: "Opening", w: result.white.opening.accuracy, b: result.black.opening.accuracy },
    { name: "Middlegame", w: result.white.middlegame.accuracy, b: result.black.middlegame.accuracy },
    {
      name: "Blunders",
      w: 100 - Math.min(100, (result.white.counts.clown ?? 0) * 25 + (result.white.counts.bad ?? 0) * 12),
      b: 100 - Math.min(100, (result.black.counts.clown ?? 0) * 25 + (result.black.counts.bad ?? 0) * 12),
    },
  ];

  const time = analyzeTimeUsage(result.moves, result.pgn);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-white/[0.07] bg-[#0f1318] p-3 space-y-2">
        <div className="text-[10px] uppercase text-[var(--text-dim)] font-semibold">
          Time management · score {time.source === "none" ? "—" : time.score}
        </div>
        <p className="text-[11px] text-[var(--text-dim)]">
          Source: {time.source}
          {time.source === "pgn" ? " ([%clk] in PGN)" : time.source === "estimated" ? " (no clock stamps)" : ""}
        </p>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div>
            <div className="text-[var(--text-dim)]">Open</div>
            <div className="font-mono">{Math.round(time.phaseAvgMs.opening / 100) / 10}s</div>
          </div>
          <div>
            <div className="text-[var(--text-dim)]">Middle</div>
            <div className="font-mono">{Math.round(time.phaseAvgMs.middlegame / 100) / 10}s</div>
          </div>
          <div>
            <div className="text-[var(--text-dim)]">End</div>
            <div className="font-mono">{Math.round(time.phaseAvgMs.endgame / 100) / 10}s</div>
          </div>
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">
          Fast {time.fastMoves} · slow {time.slowMoves} · pressure blunders {time.pressureBlunders}
        </p>
        <ul className="text-xs text-[var(--text-muted)] space-y-1">
          {time.recs.map((r) => (
            <li key={r}>• {r}</li>
          ))}
        </ul>
      </div>

      <ChartCard title="Evaluation graph">
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={evalData}>
            <defs>
              <linearGradient id="evalFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#81b64c" stopOpacity={0.35} />
                <stop offset="50%" stopColor="#81b64c" stopOpacity={0.05} />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity={0.2} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="ply" hide />
            <YAxis domain={[-6, 6]} tick={{ fill: "#6e7681", fontSize: 10 }} width={28} />
            <Tooltip
              contentStyle={{
                background: "#161b22",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8,
                fontSize: 12,
              }}
              formatter={(v) => [`${Number(v).toFixed(2)}`, "Eval"]}
            />
            <Area
              type="monotone"
              dataKey="eval"
              stroke="#81b64c"
              fill="url(#evalFill)"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Accuracy per move">
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={accData}>
            <CartesianGrid stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="ply" hide />
            <YAxis domain={[0, 100]} tick={{ fill: "#6e7681", fontSize: 10 }} width={28} />
            <Tooltip
              contentStyle={{
                background: "#161b22",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Line
              type="monotone"
              dataKey="accuracy"
              stroke="#38bdf8"
              strokeWidth={2}
              dot={(props) => {
                const { cx, cy, payload } = props as {
                  cx: number;
                  cy: number;
                  payload: { blunder: number };
                };
                if (payload.blunder) {
                  return <circle cx={cx} cy={cy} r={4} fill="#f43f5e" key={cx} />;
                }
                return <g key={cx} />;
              }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
        <p className="text-[10px] text-[var(--text-dim)] px-1">Red dots mark blunders / clown moves</p>
      </ChartCard>

      <ChartCard title="Time per move (s)">
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={timeData}>
            <XAxis dataKey="ply" hide />
            <YAxis tick={{ fill: "#6e7681", fontSize: 10 }} width={24} />
            <Tooltip
              contentStyle={{
                background: "#161b22",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Bar dataKey="time" radius={[2, 2, 0, 0]}>
              {timeData.map((e, i) => (
                <Cell key={i} fill={e.color === "w" ? "#e5e7eb" : "#4b5563"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Where you stand this game">
        <div className="space-y-3 p-1">
          {stand.map((s) => (
            <div key={s.name} className="space-y-1">
              <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                <span>{s.name}</span>
                <span className="font-mono">
                  {s.w.toFixed(0)} · {s.b.toFixed(0)}
                </span>
              </div>
              <div className="flex gap-1 h-2">
                <div className="flex-1 rounded-full bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${Math.min(100, s.w)}%` }}
                  />
                </div>
                <div className="flex-1 rounded-full bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-sky-500"
                    style={{ width: `${Math.min(100, s.b)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </ChartCard>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-[#0f1318] p-3 space-y-2">
      <div className="text-[10px] uppercase tracking-wider text-[var(--text-dim)] font-semibold">
        {title}
      </div>
      {children}
    </div>
  );
}
