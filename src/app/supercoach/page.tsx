"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import { Brain, CheckCircle2, Flame, Sparkles, Target } from "lucide-react";
import { LazyChessBoard as ChessBoard } from "@/components/chess/lazyBoard";
import { getCoachPlan, type CoachPlan } from "@/lib/coach";
import {
  addXp,
  claimQuest,
  getDailyQuests,
  loadEngagement,
  type EngagementState,
} from "@/lib/engagement";
import dynamic from "next/dynamic";
import { emitRewardToast } from "@/components/growth/ToastReward";
import { playSound, soundFromSan } from "@/lib/chess/sound";
import { useSettings } from "@/lib/hooks/useSettings";
import { randomPuzzle, matchPuzzleSan, type Puzzle } from "@/lib/puzzles";
import { styleEmbeddingFromPgnSans } from "@/lib/ml/nnEval";
import { listGames } from "@/lib/storage";
import { WeaknessDashboardPanel } from "@/components/coach/WeaknessDashboard";
import { recommendToday } from "@/lib/training/recommend";
import { cn } from "@/lib/utils";

const GameImportHub = dynamic(
  () => import("@/components/analyze/GameImportHub").then((m) => m.GameImportHub),
  { ssr: false },
);

export default function SupercoachPage() {
  const [plan, setPlan] = useState<CoachPlan>({
    greeting: "",
    focus: "Reading your games…",
    streak: 0,
    weeklyGoalMinutes: 45,
    weeklyDoneMinutes: 0,
    quests: [],
    weaknesses: [],
  });
  const [recTasks, setRecTasks] = useState<ReturnType<typeof recommendToday>>([]);
  const { settings } = useSettings();
  const [eng, setEng] = useState<EngagementState | null>(null);
  const [claimed, setClaimed] = useState<Record<string, boolean>>({});
  const [showImport, setShowImport] = useState(false);
  const [daily, setDaily] = useState(() => getDailyQuests());
  const [drill, setDrill] = useState<Puzzle | null>(null);
  const [drillFen, setDrillFen] = useState("");
  const [drillSol, setDrillSol] = useState(0);
  const [drillMsg, setDrillMsg] = useState("Start a mini-drill below.");
  const [styleLabel, setStyleLabel] = useState("Balanced");

  useEffect(() => {
    setEng(loadEngagement());
    setDaily(getDailyQuests());
    const t = window.setTimeout(() => {
      try {
        setPlan(getCoachPlan());
        setRecTasks(recommendToday());
      } catch {
        /* */
      }
      try {
        const games = listGames().slice(0, 5);
        const sans = games.flatMap((g) => {
          try {
            const c = new Chess();
            c.loadPgn(g.pgn, { strict: false } as never);
            return c.history();
          } catch {
            return [];
          }
        });
        if (sans.length) setStyleLabel(styleEmbeddingFromPgnSans(sans).label);
      } catch {
        /* */
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const claim = (id: string, xp: number) => {
    const r = claimQuest(id) ?? addXp(xp, "Module complete");
    setClaimed((c) => ({ ...c, [id]: true }));
    setEng(loadEngagement());
    setDaily(getDailyQuests());
    emitRewardToast({ gain: r.gain, bonus: r.bonus, reason: "Module complete" });
  };

  const startDrill = () => {
    const p = randomPuzzle();
    setDrill(p);
    setDrillFen(p.fen);
    setDrillSol(0);
    setDrillMsg(p.hint || "Find the best move.");
  };

  const onDrillMove = (m: { from: string; to: string; promotion?: string }) => {
    if (!drill) return false;
    const c = new Chess(drillFen);
    let moved;
    try {
      moved = c.move({
        from: m.from,
        to: m.to,
        promotion: (m.promotion as "q") || "q",
      });
    } catch {
      playSound("error", settings.sound);
      return false;
    }
    if (!moved) return false;
    if (!matchPuzzleSan(moved.san, drill.solutionSan[drillSol])) {
      playSound("error", settings.sound);
      setDrillMsg(drill.hint ? `Hint: ${drill.hint}` : "Try again.");
      setDrillFen(drill.fen);
      setDrillSol(0);
      return false;
    }
    soundFromSan(moved.san, settings.sound);
    let idx = drillSol + 1;
    let fen = c.fen();
    if (idx < drill.solutionSan.length) {
      try {
        const rep = c.move(drill.solutionSan[idx]);
        if (rep) {
          soundFromSan(rep.san, settings.sound);
          fen = c.fen();
          idx += 1;
        }
      } catch {
        idx = drill.solutionSan.length;
      }
    }
    setDrillFen(fen);
    setDrillSol(idx);
    if (idx >= drill.solutionSan.length) {
      setDrillMsg("Solved! +XP");
      playSound("success", settings.sound);
      addXp(12, "Coach drill");
      setEng(loadEngagement());
      window.setTimeout(startDrill, 700);
    } else setDrillMsg("Good — continue.");
    return true;
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto page-enter">
      <div className="space-y-3">
        <div className="section-title flex items-center gap-2">
          <Brain size={12} className="text-emerald-400" /> Supercoach
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          Your free AI chess coach
        </h1>
        <p className="text-[var(--text-muted)] max-w-2xl leading-relaxed">
          Simple plan for today: fix mistakes, train tactics, and stay on a streak. Import games or
          jump into a mini-drill with move sounds.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowImport((v) => !v)}
          >
            <Sparkles size={16} />
            {showImport ? "Hide import" : "Import my games"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={startDrill}>
            Start mini-drill
          </button>
          <Link href="/train" className="btn btn-ghost">
            All puzzles
          </Link>
        </div>
      </div>

      {showImport && (
        <div className="space-y-2">
          <p className="text-sm text-[var(--text-muted)]">
            Load Chess.com / Lichess games, then open any one in full review.
          </p>
          <GameImportHub />
        </div>
      )}

      <WeaknessDashboardPanel />

      {recTasks.length > 0 && (
        <div className="panel p-5 space-y-3">
          <div className="section-title">Daily plan (from your games)</div>
          {recTasks.map((t) => (
            <Link
              key={t.id}
              href={t.href}
              className="flex justify-between gap-3 rounded-xl border border-white/8 px-3 py-2.5 hover:border-emerald-500/30"
            >
              <div>
                <div className="text-sm font-medium">{t.title}</div>
                <p className="text-xs text-[var(--text-muted)]">{t.reason}</p>
                <p className="text-[11px] text-[var(--text-dim)]">{t.benefit}</p>
              </div>
              <span className="text-[11px] text-[var(--text-dim)] shrink-0">
                {t.duration}m · {t.difficulty}
              </span>
            </Link>
          ))}
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-3">
        <div className="panel p-4">
          <div className="text-[10px] uppercase text-[var(--text-dim)]">Today&apos;s focus</div>
          <div className="font-semibold mt-1 text-sm">{plan.focus}</div>
        </div>
        <div className="panel p-4">
          <div className="text-[10px] uppercase text-[var(--text-dim)] flex items-center gap-1">
            <Flame size={10} /> Day streak
          </div>
          <div className="font-mono text-2xl font-semibold text-amber-400 mt-1">
            {eng?.streak ?? plan.streak}
          </div>
        </div>
        <div className="panel p-4">
          <div className="text-[10px] uppercase text-[var(--text-dim)]">Your style (ML)</div>
          <div className="font-semibold mt-1 text-sm text-emerald-300">{styleLabel}</div>
        </div>
      </div>

      {/* Interactive drill — fixes “moves not moving” by using real ChessBoard + sounds */}
      {drill && (
        <div className="panel p-4 sm:p-5 space-y-3">
          <div className="section-title">Live coach drill</div>
          <p className="text-sm text-[var(--text-muted)]">{drillMsg}</p>
          <div className="max-w-[min(100%,360px)]">
            <ChessBoard
              fen={drillFen}
              interactive
              onMove={onDrillMove}
              boardThemeId={settings.boardTheme}
              showLegalMoves={settings.showLegalMoves}
              showCoordinates={settings.coord}
              orientation={drill.sideToMove === "b" ? "black" : "white"}
            />
          </div>
          <button type="button" className="btn btn-secondary !text-sm" onClick={startDrill}>
            Next drill
          </button>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Target size={18} className="text-emerald-400" /> Training modules
        </h2>
        <div className="grid gap-3">
          {plan.quests.map((q) => {
            const done = claimed[q.id];
            return (
              <div
                key={q.id}
                className={cn(
                  "panel p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 justify-between",
                  done && "opacity-70",
                )}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip !cursor-default !py-0.5 text-[10px]">{q.tag}</span>
                    <span className="text-xs text-[var(--text-dim)]">
                      {q.minutes} min · +{q.xp} XP
                    </span>
                  </div>
                  <div className="font-semibold">{q.title}</div>
                  <p className="text-sm text-[var(--text-muted)]">{q.detail}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link href={q.href} className="btn btn-secondary !text-sm">
                    Start
                  </Link>
                  <button
                    type="button"
                    className="btn btn-primary !text-sm"
                    disabled={done}
                    onClick={() => claim(q.id, q.xp)}
                  >
                    {done ? (
                      <>
                        <CheckCircle2 size={14} /> Done
                      </>
                    ) : (
                      "Claim"
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel p-5 space-y-3">
        <h2 className="font-semibold">Things to work on</h2>
        <ul className="space-y-2">
          {plan.weaknesses.map((w) => (
            <li key={w} className="text-sm text-[var(--text-muted)] flex gap-2">
              <span className="text-amber-400">•</span> {w}
            </li>
          ))}
        </ul>
      </div>

      {daily.length > 0 && (
        <div className="panel p-5 space-y-2">
          <div className="section-title">Daily quests</div>
          {daily.map((q) => (
            <div key={q.id} className="text-sm text-[var(--text-muted)] flex justify-between gap-2">
              <span>
                {q.title}{" "}
                <span className="text-[var(--text-dim)]">
                  {q.progress}/{q.target}
                </span>
              </span>
              <Link href={q.href} className="text-amber-400 text-xs">
                Go
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
