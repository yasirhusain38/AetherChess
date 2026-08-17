"use client";

import Link from "next/link";
import { Bot, Crosshair, Flame, Shield, Swords, Target, Zap } from "lucide-react";
import type { UltraDeepResult } from "@/lib/chess/ultraDeepScout";
import { SeverityBadge, StatBar } from "@/components/ui/StatBar";
import { InfoTip } from "@/components/ui/InfoTip";
import {
  BREAKDOWN_HELP,
  EXTRA_HELP,
  METRIC_HELP,
  PLAN_HELP,
  SCORE_HELP,
} from "@/lib/scout/helpCopy";
import { cn } from "@/lib/utils";

export function UltraReport({
  ultra,
  twinHref,
  username,
}: {
  ultra: UltraDeepResult;
  twinHref: string;
  username: string;
}) {
  return (
    <div className="space-y-4">
      {/* Oracle hero — plain language */}
      <div className="panel p-5 sm:p-6 space-y-4 glow-ring border-emerald-500/20">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="section-title flex items-center gap-2">
              <Zap size={12} className="text-amber-400" /> Scout report
              <InfoTip title="Scout report">
                We read their recent online games and turn them into a short plan for your next
                match: what they repeat, where they slip, and what you should play.
              </InfoTip>
            </div>
            <h2 className="text-xl font-semibold mt-1">How {username} plays</h2>
            <p className="text-sm text-[var(--text-muted)] mt-1 max-w-2xl">
              {ultra.battlePlan.headline}
            </p>
            <p className="text-xs text-[var(--text-dim)] mt-2 max-w-2xl leading-relaxed">
              The four scores are not ratings. Tap any{" "}
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-white/20 text-[9px]">
                i
              </span>{" "}
              for a one-sentence definition. Start with the game plan below.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ScorePill label="Oracle" value={ultra.oracleScore} accent="cyan" />
            <ScorePill label="Prep" value={ultra.prepScore} accent="violet" />
            <ScorePill label="Stalker+" value={ultra.stalkerScore} accent="amber" />
            <ScorePill label="Entropy" value={ultra.fingerprintEntropy} accent="emerald" />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {ultra.oracleBreakdown.map((b) => (
            <div key={b.label} className="glass rounded-xl p-3">
              <div className="flex justify-between text-[10px] uppercase text-[var(--text-dim)] items-center">
                <span className="flex items-center gap-0.5">
                  {b.label}
                  <InfoTip title={BREAKDOWN_HELP[b.label]?.title || b.label}>
                    {BREAKDOWN_HELP[b.label]?.body ||
                      "One part of the report. Higher usually means a clearer weakness you can use."}
                  </InfoTip>
                </span>
              </div>
              <div className="font-mono text-lg font-semibold mt-0.5">{b.score}</div>
              <div className="text-[11px] text-[var(--text-muted)] line-clamp-2">{b.note}</div>
              <div className="progress-bar mt-2">
                <span style={{ width: `${b.score}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="text-xs text-[var(--text-dim)] flex flex-wrap gap-3">
          <span className="inline-flex items-center">
            Trust level:{" "}
            <strong className="text-amber-400 capitalize ml-1">{ultra.confidence.reliability}</strong>
            <InfoTip title={METRIC_HELP["Trust level"].title}>
              {METRIC_HELP["Trust level"].body}
            </InfoTip>
          </span>
          <span>{ultra.confidence.dataFreshness}</span>
          <span>Games quality {ultra.confidence.sampleQuality}/100</span>
        </div>
      </div>

      {/* Battle plan */}
      <div className="panel p-5 space-y-4 border border-amber-400/20">
        <div className="section-title flex items-center gap-2">
          <Swords size={12} className="text-amber-300" /> Simple game plan
          <InfoTip title={METRIC_HELP["Game plan"].title}>{METRIC_HELP["Game plan"].body}</InfoTip>
        </div>
        <div className="grid md:grid-cols-2 gap-3 text-sm">
          <PlanRow title="Color" body={ultra.battlePlan.colorAdvice} tip={PLAN_HELP.Color} />
          <PlanRow
            title="Time control"
            body={ultra.battlePlan.timeAdvice}
            tip={PLAN_HELP["Time control"]}
          />
          <PlanRow title="Opening" body={ultra.battlePlan.openingAdvice} tip={PLAN_HELP.Opening} />
          <PlanRow
            title="Middlegame"
            body={ultra.battlePlan.middlegameAdvice}
            tip={PLAN_HELP.Middlegame}
          />
          <PlanRow title="Endgame" body={ultra.battlePlan.endgameAdvice} tip={PLAN_HELP.Endgame} />
          <PlanRow title="Mindset" body={ultra.battlePlan.psychologicalAdvice} tip={PLAN_HELP.Mindset} />
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-3">
            <div className="text-xs font-semibold text-emerald-300 mb-2">DO</div>
            <ul className="space-y-1.5 text-sm text-[var(--text-muted)]">
              {ultra.battlePlan.doList.map((x) => (
                <li key={x}>▸ {x}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-3">
            <div className="text-xs font-semibold text-rose-300 mb-2">DON&apos;T</div>
            <ul className="space-y-1.5 text-sm text-[var(--text-muted)]">
              {ultra.battlePlan.dontList.map((x) => (
                <li key={x}>▸ {x}</li>
              ))}
            </ul>
          </div>
        </div>
        <Link href={twinHref} className="btn btn-primary">
          <Bot size={16} />
          Train Twin Bot · {username}
        </Link>
      </div>

      {/* Insights */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {ultra.insights.map((ins) => (
          <div
            key={ins.title}
            className={cn(
              "panel p-4 space-y-2",
              ins.edge === "huge" && "border-emerald-500/30",
              ins.edge === "solid" && "border-white/10",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="font-semibold text-sm">
                <span className="mr-1.5">{ins.icon}</span>
                {ins.title}
              </div>
              <span
                className={cn(
                  "text-[10px] uppercase font-bold",
                  ins.edge === "huge" && "text-amber-400",
                  ins.edge === "solid" && "text-amber-400",
                  ins.edge === "small" && "text-[var(--text-dim)]",
                )}
              >
                {ins.edge} edge
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">{ins.body}</p>
          </div>
        ))}
      </div>

      {/* Style radar + conversion */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="panel p-5 space-y-3">
          <div className="section-title flex items-center gap-1">
            How they like to play
            <InfoTip title={METRIC_HELP["Style radar"].title}>
              {METRIC_HELP["Style radar"].body}
            </InfoTip>
          </div>
          {ultra.styleRadar.labels.map((label, i) => (
            <StatBar
              key={label}
              label={label}
              value={ultra.styleRadar.values[i] ?? 0}
              color={i % 2 === 0 ? "var(--accent)" : "var(--accent-2)"}
            />
          ))}
        </div>
        <div className="panel p-5 space-y-3">
          <div className="section-title flex items-center gap-2">
            <Target size={12} /> Converting wins
            <InfoTip title={METRIC_HELP["Converting wins"].title}>
              {METRIC_HELP["Converting wins"].body}
            </InfoTip>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Mini
              label="Collapse rate"
              value={`${ultra.conversion.collapseRate}%`}
              danger
              tip={METRIC_HELP["Collapse rate"].body}
              tipTitle={METRIC_HELP["Collapse rate"].title}
            />
            <Mini
              label="Comeback rate"
              value={`${ultra.conversion.stealRate}%`}
              good
              tip={METRIC_HELP["Comeback rate"].body}
              tipTitle={METRIC_HELP["Comeback rate"].title}
            />
            <Mini
              label="When ahead"
              value={`${ultra.conversion.whenAheadWins}W ${ultra.conversion.whenAheadDraws}D ${ultra.conversion.whenAheadLosses}L`}
              tip={METRIC_HELP["When ahead"].body}
              tipTitle={METRIC_HELP["When ahead"].title}
            />
            <Mini
              label="When behind"
              value={`${ultra.conversion.whenBehindWins}W ${ultra.conversion.whenBehindDraws}D ${ultra.conversion.whenBehindLosses}L`}
              tip={METRIC_HELP["When behind"].body}
              tipTitle={METRIC_HELP["When behind"].title}
            />
          </div>
          <div className="section-title pt-2 flex items-center gap-1">
            Where they blunder
            <InfoTip title="Where they blunder">
              Opening is the first ~12 moves, middlegame is the middle, endgame is when few pieces
              remain. The tallest bar is the phase they mishandle most — play for that part of the
              game.
            </InfoTip>
          </div>
          <StatBar label="Opening" value={ultra.phaseBlunderHeat.opening} color="var(--warning)" />
          <StatBar
            label="Middlegame"
            value={ultra.phaseBlunderHeat.middlegame}
            color="var(--danger)"
          />
          <StatBar label="Endgame" value={ultra.phaseBlunderHeat.endgame} color="#ff9f43" />
        </div>
      </div>

      {/* Piece DNA + signatures */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="panel p-5 space-y-3">
          <div className="section-title flex items-center gap-1">
            Favorite pieces
            <InfoTip title={METRIC_HELP["Piece DNA"].title}>{METRIC_HELP["Piece DNA"].body}</InfoTip>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            They love the <strong className="text-white">{ultra.pieceDNA.favoritePiece}</strong> ·
            they underuse the{" "}
            <strong className="text-white">{ultra.pieceDNA.neglectedPiece}</strong>
          </p>
          <div className="section-title">How often each piece moves</div>
          {Object.entries(ultra.pieceDNA.movedShare).map(([k, v]) => (
            <StatBar key={k} label={k.toUpperCase()} value={v} color="var(--accent)" />
          ))}
          <div className="section-title pt-1">Pieces they hang (lose for free)</div>
          {Object.entries(ultra.pieceDNA.hungTendency).map(([k, v]) => (
            <StatBar key={k} label={k.toUpperCase()} value={v} color="var(--danger)" />
          ))}
        </div>
        <div className="panel p-5 space-y-3">
          <div className="section-title flex items-center gap-1">
            Extra stats
            <InfoTip title={METRIC_HELP["Extra stats"].title}>
              {METRIC_HELP["Extra stats"].body}
            </InfoTip>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {(
              [
                ["Early queen outings", ultra.signatures.earlyQueenOutings],
                ["Queen trade rate", `${ultra.signatures.dualQueenTradeRate}%`],
                ["Sac wins", ultra.signatures.sacrificeWins],
                ["King walks", ultra.signatures.kingWalks],
                ["Pawn storm", ultra.signatures.pawnStormScore],
                ["Check density", `${ultra.signatures.checkDensity}%`],
                ["Capture density", `${ultra.signatures.captureDensity}%`],
                ["Quiet bias", `${ultra.signatures.quietMoveBias}%`],
                ["Opp. castling", `${ultra.signatures.oppositeCastlingRate}%`],
                ["Q-trade avoid", `${ultra.signatures.queenTradeAvoidance}%`],
                ["En passant rate", `${ultra.signatures.enPassantRate}%`],
                ["Underpromos", ultra.signatures.underpromotions],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="glass rounded-lg px-2.5 py-2">
                <div className="text-[var(--text-dim)] flex items-center gap-0.5">
                  {k}
                  {EXTRA_HELP[k] && (
                    <InfoTip title={k} align="right">
                      {EXTRA_HELP[k]}
                    </InfoTip>
                  )}
                </div>
                <div className="font-mono font-semibold text-sm mt-0.5">{v}</div>
              </div>
            ))}
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            Kill shots: {ultra.killShots.matesDelivered} mates ({ultra.killShots.shortMates} early) ·
            Resign pressure {ultra.killShots.resignPressure}
          </div>
        </div>
      </div>

      {/* Prep pack */}
      <div className="panel p-5 space-y-3">
        <div className="section-title flex items-center gap-2">
          <Flame size={12} className="text-orange-300" /> Top 5 prep ideas
          <InfoTip title={METRIC_HELP["Prep pack"].title}>{METRIC_HELP["Prep pack"].body}</InfoTip>
        </div>
        {ultra.prepPack.map((p) => (
          <div
            key={p.priority}
            className="rounded-xl border border-white/10 bg-white/[0.03] p-3 space-y-1"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/15 text-amber-400 text-xs font-bold">
                {p.priority}
              </span>
              <span className="font-semibold text-sm">{p.title}</span>
              <span className="chip !cursor-default !py-0.5 text-[10px] capitalize">{p.color}</span>
              <span className="ml-auto font-mono text-xs text-[var(--text-dim)]">
                conf {p.confidence}%
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">{p.idea}</p>
            {p.sample && (
              <p className="text-[11px] font-mono text-amber-300/80 truncate">{p.sample}</p>
            )}
            <p className="text-[11px] text-[var(--text-dim)]">{p.why}</p>
          </div>
        ))}
      </div>

      {/* ECO + traps */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="panel p-5 space-y-2">
          <div className="section-title">ECO fingerprint clusters</div>
          <div className="max-h-64 overflow-y-auto space-y-1.5">
            {ultra.ecoClusters.map((e) => (
              <div
                key={e.eco + e.as + e.name}
                className="flex items-center gap-2 text-sm border-b border-white/5 pb-1.5"
              >
                <span className="font-mono text-amber-400 w-10 shrink-0">{e.eco}</span>
                <span className="truncate flex-1 text-[var(--text-muted)]">{e.name}</span>
                <span className="text-[10px] capitalize text-[var(--text-dim)]">{e.as[0]}</span>
                <span className="font-mono w-12 text-right">{e.score}%</span>
                <span className="text-[var(--text-dim)] w-8 text-right text-xs">{e.games}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="panel p-5 space-y-2">
          <div className="section-title">Miniature / trap map</div>
          {ultra.traps.length === 0 && (
            <p className="text-sm text-[var(--text-dim)]">No short-loss clusters found.</p>
          )}
          {ultra.traps.map((t) => (
            <div key={t.line + t.as} className="rounded-lg border border-white/8 p-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="capitalize text-[var(--text-dim)]">{t.as}</span>
                <span className="text-[var(--danger)] font-mono">{t.lossRate}% losses</span>
              </div>
              <div className="font-mono text-[var(--text-muted)] mt-1 break-all">{t.line}</div>
              <div className="text-[var(--text-dim)] mt-1">
                {t.losses}/{t.games} · ~{t.typicalPly} plies
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Nemesis + rating bands */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="panel p-5 space-y-2">
          <div className="section-title flex items-center gap-2">
            <Crosshair size={12} /> Nemesis network
          </div>
          {ultra.nemesis.length === 0 && (
            <p className="text-sm text-[var(--text-dim)]">No repeat tormentors yet.</p>
          )}
          {ultra.nemesis.map((n) => (
            <div key={n.opponent} className="flex justify-between text-sm py-1 border-b border-white/5">
              <span className="truncate">{n.opponent}</span>
              <span className="font-mono text-[var(--danger)]">
                {n.theirScore}% · {n.games}g
              </span>
            </div>
          ))}
          {ultra.softOpponents[0] && (
            <p className="text-xs text-emerald-300/90 pt-2">
              Soft matchup: {ultra.softOpponents[0].opponent} (they only score{" "}
              {ultra.softOpponents[0].theirScore}% vs them)
            </p>
          )}
        </div>
        <div className="panel p-5 space-y-2">
          <div className="section-title">vs rating bands</div>
          {ultra.ratingBands.length === 0 && (
            <p className="text-sm text-[var(--text-dim)]">Need rated games with both ratings.</p>
          )}
          {ultra.ratingBands.map((b) => (
            <div key={b.band} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-muted)]">{b.label}</span>
                <span className="font-mono">
                  {b.score}% · {b.games}g
                </span>
              </div>
              <div className="progress-bar">
                <span style={{ width: `${b.score}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Clock + castling + rematch */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="panel p-4 space-y-2">
          <div className="section-title">Clock autopsy</div>
          {ultra.clock.hasData ? (
            <>
              <Mini label="Open spend" value={`${ultra.clock.avgSecondsSpentOpening}s`} />
              <Mini label="Middle spend" value={`${ultra.clock.avgSecondsSpentMiddle}s`} />
              <Mini label="End spend" value={`${ultra.clock.avgSecondsSpentEnd}s`} />
              <Mini label="Panic rate" value={`${ultra.clock.panicFlagRate}%`} />
              <Mini label="Scramble score" value={`${ultra.clock.timeScrambleScore}`} danger />
            </>
          ) : (
            <p className="text-xs text-[var(--text-dim)]">{ultra.clock.notes[0]}</p>
          )}
          {ultra.clock.notes.slice(1).map((n) => (
            <p key={n} className="text-[11px] text-[var(--text-muted)]">
              {n}
            </p>
          ))}
        </div>
        <div className="panel p-4 space-y-2">
          <div className="section-title">Castling psyche</div>
          <Mini label="Short" value={ultra.castling.short} />
          <Mini label="Long" value={ultra.castling.long} />
          <Mini label="Opposite" value={ultra.castling.opposite} />
          <Mini label="Avg castle ply" value={ultra.castling.delayedCastleAvgPly} />
          <Mini label="Never castled" value={`${ultra.castling.neverCastledRate}%`} />
        </div>
        <div className="panel p-4 space-y-2">
          <div className="section-title flex items-center gap-2">
            <Shield size={12} /> Rematch curse
          </div>
          <Mini label="Pairs" value={ultra.rematch.samplePairs} />
          <Mini label="2nd game score" value={`${ultra.rematch.secondGameScore}%`} />
          <p className="text-xs text-[var(--text-muted)]">{ultra.rematch.note}</p>
          {ultra.rematch.tiltConfirmed && (
            <p className="text-xs text-amber-300 font-medium">Tilt rematch pattern DETECTED</p>
          )}
        </div>
      </div>

      {/* Momentum + weekday */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="panel p-5 space-y-2">
          <div className="section-title">Momentum (rolling 10, newest→)</div>
          <div className="flex items-end gap-0.5 h-24">
            {ultra.momentum.slice(0, 30).map((m) => (
              <div
                key={m.n}
                title={`#${m.n} ${m.result} roll ${m.rollingScore}%`}
                className={cn(
                  "flex-1 min-w-[4px] rounded-t",
                  m.result === "W" && "bg-emerald-400/80",
                  m.result === "L" && "bg-rose-400/70",
                  m.result === "D" && "bg-white/30",
                )}
                style={{ height: `${Math.max(8, m.rollingScore)}%` }}
              />
            ))}
          </div>
          <p className="text-[11px] text-[var(--text-dim)]">Bar height = rolling score · color = result</p>
        </div>
        <div className="panel p-5 space-y-2">
          <div className="section-title">Weekday pulse (UTC)</div>
          {ultra.weekday.map((d) => (
            <div key={d.day} className="flex items-center gap-2 text-sm">
              <span className="w-8 text-[var(--text-dim)]">{d.day}</span>
              <div className="flex-1 progress-bar">
                <span style={{ width: `${d.games ? d.score : 0}%` }} />
              </div>
              <span className="font-mono text-xs w-16 text-right">
                {d.games ? `${d.score}%` : "—"}
              </span>
              <span className="text-[var(--text-dim)] text-xs w-8">{d.games}g</span>
            </div>
          ))}
        </div>
      </div>

      {/* Biggest swings */}
      <div className="panel p-5 space-y-2">
        <div className="section-title">Critical material swings (forensic)</div>
        {ultra.biggestSwings.length === 0 && (
          <p className="text-sm text-[var(--text-dim)]">No large swings detected in sample.</p>
        )}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {ultra.biggestSwings.map((s, i) => (
            <div key={i} className="glass rounded-lg px-3 py-2 text-xs font-mono">
              <span className="text-[var(--danger)]">{s.delta}</span> @ ply {s.ply} · {s.phase}
              <div className="text-[var(--text-muted)] mt-0.5">{s.san}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Weaknesses full */}
      <div className="panel p-5 space-y-3">
        <div className="section-title">Exploit dossier</div>
        <div className="grid md:grid-cols-2 gap-3">
          {ultra.weaknesses.map((w) => (
            <div key={w.title} className="rounded-xl border border-white/8 p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <div className="font-medium text-sm">{w.title}</div>
                <SeverityBadge severity={w.severity} />
              </div>
              <p className="text-xs text-[var(--text-muted)]">{w.detail}</p>
              <p className="text-xs text-amber-300/90">Exploit: {w.exploit}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="panel p-4 text-[11px] text-[var(--text-dim)] space-y-1">
        <div className="section-title">Caveats</div>
        {ultra.confidence.caveats.map((c) => (
          <div key={c}>▸ {c}</div>
        ))}
        <div className="pt-1 text-[var(--text-muted)]">
          Built from their real games: openings they repeat, spots they throw, and a concrete plan
          for your next match — not a generic lesson.
        </div>
      </div>
    </div>
  );
}

function ScorePill({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: "cyan" | "violet" | "amber" | "emerald";
}) {
  const ring =
    accent === "cyan"
      ? "var(--accent)"
      : accent === "violet"
        ? "var(--accent-2)"
        : accent === "amber"
          ? "var(--warning)"
          : "var(--success)";
  return (
    <div className="glass rounded-2xl px-3 py-2 min-w-[4.5rem] text-center">
      <div className="text-[9px] uppercase text-[var(--text-dim)] flex items-center justify-center gap-0.5">
        {label}
        {SCORE_HELP[label] && (
          <InfoTip title={SCORE_HELP[label].title} align="right">
            {SCORE_HELP[label].body}
          </InfoTip>
        )}
      </div>
      <div className="text-xl font-mono font-semibold" style={{ color: ring }}>
        {value}
      </div>
    </div>
  );
}

function PlanRow({
  title,
  body,
  tip,
}: {
  title: string;
  body: string;
  tip?: string;
}) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
      <div className="text-[10px] uppercase tracking-wide text-[var(--text-dim)] flex items-center gap-0.5">
        {title}
        {tip && <InfoTip title={title}>{tip}</InfoTip>}
      </div>
      <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">{body}</p>
    </div>
  );
}

function Mini({
  label,
  value,
  danger,
  good,
  tip,
  tipTitle,
}: {
  label: string;
  value: string | number;
  danger?: boolean;
  good?: boolean;
  tip?: string;
  tipTitle?: string;
}) {
  return (
    <div className="flex justify-between text-xs py-0.5 gap-2">
      <span className="text-[var(--text-dim)] flex items-center gap-0.5 min-w-0">
        {label}
        {tip && <InfoTip title={tipTitle || label}>{tip}</InfoTip>}
      </span>
      <span
        className={cn(
          "font-mono shrink-0",
          danger && "text-[var(--danger)]",
          good && "text-[var(--success)]",
        )}
      >
        {value}
      </span>
    </div>
  );
}
