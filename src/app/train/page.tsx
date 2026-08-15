"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import { useQueryParams } from "@/lib/hooks/useQueryParams";
import {
  CheckCircle2,
  Flame,
  GraduationCap,
  Timer,
  Zap,
  Target,
  Swords,
} from "lucide-react";
import { LazyChessBoard as ChessBoard } from "@/components/chess/lazyBoard";
import { getCoachPlan, type CoachPlan } from "@/lib/coach";
import { playSound, soundFromSan } from "@/lib/chess/sound";
import { useSettings } from "@/lib/hooks/useSettings";
import {
  PUZZLES,
  PUZZLE_THEMES,
  matchPuzzleSan,
  puzzlesByFamily,
  puzzlesByTheme,
  randomPuzzle,
  type Puzzle,
} from "@/lib/puzzles";
import {
  loadPersonalPuzzles,
  loadPuzzleRating,
  markPersonalPuzzleFailed,
  markPersonalPuzzleSolved,
  personalMotifs,
  rebuildPersonalPuzzleQueue,
  type PersonalPuzzle,
} from "@/lib/personal/mistakePuzzles";
import { emitRewardToast } from "@/components/growth/ToastReward";
import {
  claimQuest,
  getDailyQuests,
  loadEngagement,
  trackPuzzle,
} from "@/lib/engagement";
import { bumpStats } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { CommentThread } from "@/components/community/CommentThread";

type Tab = "plan" | "puzzles" | "mine" | "storm" | "rush" | "endgame";

function tabFromMode(mode: string | null): Tab {
  if (mode === "storm") return "storm";
  if (mode === "rush") return "rush";
  if (mode === "endgame") return "endgame";
  if (mode === "puzzles") return "puzzles";
  if (mode === "mine") return "mine";
  return "plan";
}

export default function TrainPage() {
  const { get } = useQueryParams();
  const mode = get("mode");
  const { settings } = useSettings();
  const [plan, setPlan] = useState<CoachPlan | null>(null);
  const [tab, setTab] = useState<Tab>("plan");
  const [theme, setTheme] = useState<string>("All");

  // Apply ?mode= after mount (no Suspense hang for crawlers)
  useEffect(() => {
    setTab(tabFromMode(mode));
  }, [mode]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        setPlan(getCoachPlan());
      } catch {
        setPlan(null);
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  const pool = useMemo(() => {
    if (tab === "endgame") return puzzlesByFamily("endgame");
    return puzzlesByTheme(theme);
  }, [tab, theme]);

  // Puzzles
  const [puzzle, setPuzzle] = useState<Puzzle>(PUZZLES[0]);
  const [puzzleFen, setPuzzleFen] = useState(PUZZLES[0].fen);
  const [solutionIdx, setSolutionIdx] = useState(0);
  const [msg, setMsg] = useState("Find the best move.");
  const [solved, setSolved] = useState(0);
  const [failed, setFailed] = useState(0);

  // Storm (3 min)
  const [stormActive, setStormActive] = useState(false);
  const [stormLeft, setStormLeft] = useState(180);
  const [stormScore, setStormScore] = useState(0);
  const [stormPuzzle, setStormPuzzle] = useState<Puzzle>(PUZZLES[0]);
  const [stormFen, setStormFen] = useState(PUZZLES[0].fen);
  const [stormSolIdx, setStormSolIdx] = useState(0);
  const [stormBest, setStormBest] = useState(0);
  const stormScoreRef = useRef(0);
  const stormEndedRef = useRef(false);

  // Personal puzzles from your mistakes
  const [mineList, setMineList] = useState<PersonalPuzzle[]>([]);
  const [mineMotif, setMineMotif] = useState("All");
  const [minePuzzle, setMinePuzzle] = useState<PersonalPuzzle | null>(null);
  const [mineFen, setMineFen] = useState("");
  const [mineSol, setMineSol] = useState(0);
  const [mineMsg, setMineMsg] = useState("Scan your games to build a queue.");
  const [puzzleRating, setPuzzleRating] = useState(() =>
    typeof window !== "undefined" ? loadPuzzleRating() : { rating: 1200, rd: 350, games: 0, history: [] },
  );

  // Rush (60s)
  const [rushActive, setRushActive] = useState(false);
  const [rushLeft, setRushLeft] = useState(60);
  const [rushScore, setRushScore] = useState(0);
  const [rushBest, setRushBest] = useState(0);
  const [rushPuzzle, setRushPuzzle] = useState<Puzzle>(PUZZLES[0]);
  const [rushFen, setRushFen] = useState(PUZZLES[0].fen);
  const [rushSolIdx, setRushSolIdx] = useState(0);
  const rushScoreRef = useRef(0);
  const rushEndedRef = useRef(false);

  const loadPuzzle = (p?: Puzzle) => {
    const next = p ?? randomPuzzle(pool.length ? pool : PUZZLES);
    setPuzzle(next);
    setPuzzleFen(next.fen);
    setSolutionIdx(0);
    setMsg(`${next.theme} · ${next.rating} · Your move`);
  };

  // Load once when switching tab/theme — avoid mid-solve resets
  useEffect(() => {
    if (tab === "puzzles" || tab === "endgame") {
      const p =
        tab === "endgame"
          ? randomPuzzle(puzzlesByFamily("endgame"))
          : randomPuzzle(puzzlesByTheme(theme));
      setPuzzle(p);
      setPuzzleFen(p.fen);
      setSolutionIdx(0);
      setMsg(p.hint ? `${p.theme} · ${p.rating} — ${p.hint}` : `${p.theme} · ${p.rating}`);
    }
    if (tab === "mine") {
      const list = rebuildPersonalPuzzleQueue();
      setMineList(list);
      setPuzzleRating(loadPuzzleRating());
      const open = list.filter((p) => !p.solved);
      const filtered =
        mineMotif === "All" ? open : open.filter((p) => p.motif === mineMotif);
      const next = filtered[0] || null;
      setMinePuzzle(next);
      setMineFen(next?.fen || "");
      setMineSol(0);
      setMineMsg(
        next
          ? `${next.motif} · from your games`
          : "No personal puzzles yet — review games or tap Rebuild.",
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, theme, mineMotif]);

  useEffect(() => {
    if (!stormActive) return;
    stormEndedRef.current = false;
    const started = Date.now();
    const total = 180_000;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((total - (Date.now() - started)) / 1000));
      setStormLeft(left);
      if (left <= 0 && !stormEndedRef.current) {
        stormEndedRef.current = true;
        window.clearInterval(id);
        setStormActive(false);
        const score = stormScoreRef.current;
        bumpStats({ stormBest: score });
        setStormBest((b) => Math.max(b, score));
        playSound("gameEnd", settings.sound);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [stormActive, settings.sound]);

  useEffect(() => {
    if (!rushActive) return;
    rushEndedRef.current = false;
    const started = Date.now();
    const total = 60_000;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((total - (Date.now() - started)) / 1000));
      setRushLeft(left);
      if (left <= 0 && !rushEndedRef.current) {
        rushEndedRef.current = true;
        window.clearInterval(id);
        setRushActive(false);
        const score = rushScoreRef.current;
        setRushBest((b) => Math.max(b, score));
        playSound("gameEnd", settings.sound);
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [rushActive, settings.sound]);

  const startStorm = () => {
    stormScoreRef.current = 0;
    stormEndedRef.current = false;
    setStormActive(true);
    setStormLeft(180);
    setStormScore(0);
    const p = randomPuzzle();
    setStormPuzzle(p);
    setStormFen(p.fen);
    setStormSolIdx(0);
  };

  const startRush = () => {
    rushScoreRef.current = 0;
    rushEndedRef.current = false;
    setRushActive(true);
    setRushLeft(60);
    setRushScore(0);
    const p = randomPuzzle(puzzlesByFamily("mate").concat(puzzlesByFamily("tactics")));
    setRushPuzzle(p);
    setRushFen(p.fen);
    setRushSolIdx(0);
  };

  const solveStep = (
    fen: string,
    p: Puzzle,
    solIdx: number,
    m: { from: string; to: string; promotion?: string },
  ):
    | { ok: false }
    | { ok: true; fen: string; solIdx: number; done: boolean } => {
    if (solIdx >= p.solutionSan.length) return { ok: false };
    const c = new Chess(fen);
    // Must be the side to move matching puzzle at start of line
    let moved;
    try {
      moved = c.move({
        from: m.from,
        to: m.to,
        promotion: (m.promotion as "q" | "r" | "b" | "n") || "q",
      });
    } catch {
      return { ok: false };
    }
    if (!moved) return { ok: false };
    const expected = p.solutionSan[solIdx];
    if (!matchPuzzleSan(moved.san, expected)) return { ok: false };
    soundFromSan(moved.san, settings.sound);
    let nextIdx = solIdx + 1;
    let nextFen = c.fen();
    // Auto-play forced opponent reply from the solution line
    if (nextIdx < p.solutionSan.length) {
      try {
        const reply = c.move(p.solutionSan[nextIdx]);
        if (reply) {
          soundFromSan(reply.san, settings.sound);
          nextFen = c.fen();
          nextIdx += 1;
        }
      } catch {
        // If reply illegal, still accept user move and stop line
        return { ok: true, fen: nextFen, solIdx: nextIdx, done: true };
      }
    }
    return {
      ok: true,
      fen: nextFen,
      solIdx: nextIdx,
      done: nextIdx >= p.solutionSan.length,
    };
  };

  const onPuzzleMove = (m: { from: string; to: string; promotion?: string }) => {
    const r = solveStep(puzzleFen, puzzle, solutionIdx, m);
    if (!r.ok) {
      setMsg(
        puzzle.hint
          ? `Not quite. Hint: ${puzzle.hint}`
          : `Not it. Try ${puzzle.solutionSan[solutionIdx]}.`,
      );
      setFailed((f) => f + 1);
      playSound("error", settings.sound);
      // Reset position but don't thrash theme loader
      setPuzzleFen(puzzle.fen);
      setSolutionIdx(0);
      return false;
    }
    setPuzzleFen(r.fen);
    setSolutionIdx(r.solIdx);
    if (r.done) {
      setMsg("Solved! Nice.");
      setSolved((s) => s + 1);
      bumpStats({ puzzlesSolved: 1 });
      try {
        const xp = trackPuzzle();
        emitRewardToast({ gain: xp.gain, bonus: xp.bonus, reason: "Puzzle" });
      } catch {
        /* */
      }
      playSound("success", settings.sound);
      window.setTimeout(() => loadPuzzle(), 600);
    } else setMsg("Good — keep going.");
    return true;
  };

  const onStormMove = (m: { from: string; to: string; promotion?: string }) => {
    if (!stormActive) return false;
    const r = solveStep(stormFen, stormPuzzle, stormSolIdx, m);
    if (!r.ok) {
      playSound("error", settings.sound);
      const p = randomPuzzle();
      setStormPuzzle(p);
      setStormFen(p.fen);
      setStormSolIdx(0);
      return false;
    }
    setStormFen(r.fen);
    setStormSolIdx(r.solIdx);
    if (r.done) {
      setStormScore((s) => {
        const ns = s + 1;
        stormScoreRef.current = ns;
        return ns;
      });
      playSound("success", settings.sound);
      const p = randomPuzzle();
      setStormPuzzle(p);
      setStormFen(p.fen);
      setStormSolIdx(0);
    }
    return true;
  };

  const onRushMove = (m: { from: string; to: string; promotion?: string }) => {
    if (!rushActive) return false;
    const r = solveStep(rushFen, rushPuzzle, rushSolIdx, m);
    if (!r.ok) {
      playSound("error", settings.sound);
      // Rush: wrong move skips (no reset to start — Chess.com style skip)
      const p = randomPuzzle(puzzlesByFamily("tactics").concat(puzzlesByFamily("mate")));
      setRushPuzzle(p);
      setRushFen(p.fen);
      setRushSolIdx(0);
      return false;
    }
    setRushFen(r.fen);
    setRushSolIdx(r.solIdx);
    if (r.done) {
      setRushScore((s) => {
        const ns = s + 1;
        rushScoreRef.current = ns;
        return ns;
      });
      try {
        trackPuzzle();
      } catch {
        /* */
      }
      bumpStats({ puzzlesSolved: 1 });
      playSound("success", settings.sound);
      const p = randomPuzzle(puzzlesByFamily("tactics").concat(puzzlesByFamily("mate")));
      setRushPuzzle(p);
      setRushFen(p.fen);
      setRushSolIdx(0);
    }
    return true;
  };

  const weeklyPct = plan
    ? Math.round((plan.weeklyDoneMinutes / Math.max(1, plan.weeklyGoalMinutes)) * 100)
    : 0;

  const onMineMove = (m: { from: string; to: string; promotion?: string }) => {
    if (!minePuzzle) return false;
    const r = solveStep(mineFen, minePuzzle, mineSol, m);
    if (!r.ok) {
      setMineMsg(minePuzzle.hint || "Not it — try again.");
      markPersonalPuzzleFailed(minePuzzle.id);
      setPuzzleRating(loadPuzzleRating());
      playSound("error", settings.sound);
      setMineFen(minePuzzle.fen);
      setMineSol(0);
      return false;
    }
    setMineFen(r.fen);
    setMineSol(r.solIdx);
    if (r.done) {
      setMineMsg("Solved — weakness converted to strength.");
      markPersonalPuzzleSolved(minePuzzle.id);
      setPuzzleRating(loadPuzzleRating());
      bumpStats({ puzzlesSolved: 1 });
      try {
        const xp = trackPuzzle();
        emitRewardToast({ gain: xp.gain, bonus: xp.bonus, reason: "Personal puzzle" });
      } catch {
        /* */
      }
      playSound("success", settings.sound);
      window.setTimeout(() => {
        const list = loadPersonalPuzzles().filter((p) => !p.solved);
        setMineList(loadPersonalPuzzles());
        const filtered =
          mineMotif === "All" ? list : list.filter((p) => p.motif === mineMotif);
        const next = filtered[0] || null;
        setMinePuzzle(next);
        setMineFen(next?.fen || "");
        setMineSol(0);
        setMineMsg(next ? `${next.motif} · next` : "Queue clear — import more games.");
      }, 500);
    } else setMineMsg("Good — continue.");
    return true;
  };

  return (
    <div className="fade-up space-y-6">
      <div>
        <div className="section-title">Learn & Improve</div>
        <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
          <GraduationCap className="text-emerald-300" size={28} />
          Train
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          {plan?.greeting || "Puzzles, storm, and a coach plan from your games."}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["plan", "Coach plan"],
            ["mine", "From your games"],
            ["puzzles", "Puzzles"],
            ["rush", "Puzzle Rush"],
            ["storm", "Puzzle Storm"],
            ["endgame", "Endgame"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={cn("chip", tab === id && "chip-active")}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "plan" && (
        <div className="panel p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="section-title">Today&apos;s living plan</div>
              <div className="font-semibold mt-1">
                Focus: {plan?.focus || "Reading your games…"}
              </div>
            </div>
            <span className="chip !cursor-default">
              <Flame size={14} className="text-orange-300" />
              {loadEngagement().streak} day streak
            </span>
          </div>
          <div className="progress-bar">
            <span style={{ width: `${weeklyPct}%` }} />
          </div>
          <p className="text-xs text-[var(--text-dim)]">
            Weekly minutes {plan?.weeklyDoneMinutes ?? 0}/{plan?.weeklyGoalMinutes ?? 45}
          </p>
          <div className="grid sm:grid-cols-3 gap-2">
            <Link href="/train?mode=rush" className="btn btn-secondary justify-start">
              <Zap size={16} /> Puzzle Rush
            </Link>
            <Link href="/train/battle" className="btn btn-secondary justify-start">
              <Swords size={16} /> Puzzle Battle
            </Link>
            <Link href="/train?mode=storm" className="btn btn-secondary justify-start">
              <Timer size={16} /> Storm
            </Link>
            <Link href="/train?mode=endgame" className="btn btn-secondary justify-start">
              <Target size={16} /> Endgames
            </Link>
            <Link href="/train?mode=mine" className="btn btn-secondary justify-start">
              <Target size={16} /> Puzzles from your games
            </Link>
          </div>
          <div className="space-y-2">
            {getDailyQuests().map((q) => (
              <div
                key={q.id}
                className="flex flex-wrap items-center justify-between gap-2 text-sm rounded-xl border border-white/8 px-3 py-2"
              >
                <div>
                  <div className="font-medium">{q.title}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {q.progress}/{q.target}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link href={q.href} className="btn btn-ghost !py-1.5 !text-xs">
                    Go
                  </Link>
                  <button
                    type="button"
                    className="btn btn-primary !py-1.5 !text-xs"
                    disabled={!q.done}
                    onClick={() => {
                      const r = claimQuest(q.id);
                      if (r)
                        emitRewardToast({
                          gain: r.gain,
                          bonus: r.bonus,
                          reason: q.title,
                        });
                    }}
                  >
                    <CheckCircle2 size={12} /> Claim
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "mine" && (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
          <div className="max-w-[min(100%,520px)] space-y-3">
            {minePuzzle ? (
              <ChessBoard
                fen={mineFen}
                interactive
                onMove={onMineMove}
                boardThemeId={settings.boardTheme}
                showLegalMoves={settings.showLegalMoves}
                showCoordinates={settings.coord}
                orientation={minePuzzle.sideToMove === "b" ? "black" : "white"}
              />
            ) : (
              <div className="panel p-8 text-center text-sm text-[var(--text-muted)]">
                No puzzles in queue. Play and review games, then rebuild.
              </div>
            )}
            <p className="text-sm text-center text-[var(--text-muted)]">{mineMsg}</p>
            <CommentThread thread="puzzles:mine" />
          </div>
          <div className="panel p-4 space-y-3">
            <div className="section-title">From your mistakes</div>
            <p className="text-xs text-[var(--text-dim)]">
              Blunders from imported/played games become puzzles. Separate puzzle rating
              tracks progress.
            </p>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-center">
              <div className="text-[10px] uppercase text-[var(--text-dim)]">Puzzle rating</div>
              <div className="text-3xl font-mono font-semibold text-emerald-300">
                {puzzleRating.rating}
              </div>
              <div className="text-[11px] text-[var(--text-dim)]">
                {puzzleRating.games} rated attempts
              </div>
              {puzzleRating.history.length > 1 && (
                <div className="mt-2 flex items-end gap-0.5 h-10 justify-center">
                  {puzzleRating.history
                    .slice(0, 24)
                    .reverse()
                    .map((h, i) => {
                      const min = Math.min(...puzzleRating.history.map((x) => x.rating));
                      const max = Math.max(...puzzleRating.history.map((x) => x.rating));
                      const span = Math.max(1, max - min);
                      const hgt = 20 + ((h.rating - min) / span) * 20;
                      return (
                        <div
                          key={i}
                          className="w-1.5 rounded-t bg-emerald-500/70"
                          style={{ height: hgt }}
                          title={`${h.rating}`}
                        />
                      );
                    })}
                </div>
              )}
            </div>
            <div className="section-title">Motif</div>
            <div className="flex flex-wrap gap-1.5">
              {personalMotifs().map((t) => (
                <button
                  key={t}
                  type="button"
                  className={cn("chip !text-xs", mineMotif === t && "chip-active")}
                  onClick={() => setMineMotif(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-secondary w-full !text-xs"
              onClick={() => {
                const list = rebuildPersonalPuzzleQueue();
                setMineList(list);
                setMineMsg(`Rebuilt · ${list.filter((p) => !p.solved).length} open`);
              }}
            >
              Rebuild from games ({mineList.length} total)
            </button>
            <Link href="/review" className="btn btn-ghost w-full !text-xs">
              Import games to feed queue
            </Link>
          </div>
        </div>
      )}

      {(tab === "puzzles" || tab === "endgame") && (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
          <div className="max-w-[min(100%,520px)] space-y-3">
            <ChessBoard
              fen={puzzleFen}
              interactive
              onMove={onPuzzleMove}
              boardThemeId={settings.boardTheme}
              showLegalMoves={settings.showLegalMoves}
              showCoordinates={settings.coord}
              orientation={puzzle.sideToMove === "b" ? "black" : "white"}
            />
            <p className="text-sm text-emerald-300">{msg}</p>
          </div>
          <div className="panel p-4 space-y-3">
            {tab === "puzzles" && (
              <>
                <div className="section-title">Theme</div>
                <div className="flex flex-wrap gap-1.5">
                  {PUZZLE_THEMES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={cn("chip !text-xs", theme === t && "chip-active")}
                      onClick={() => setTheme(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </>
            )}
            {tab === "endgame" && (
              <p className="text-sm text-[var(--text-muted)]">
                King &amp; pawn technique, opposition, and rook endgames. Pool:{" "}
                {pool.length} positions.
              </p>
            )}
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="glass rounded-xl p-3">
                <div className="text-[10px] text-[var(--text-dim)] uppercase">Solved</div>
                <div className="font-mono text-xl text-emerald-400">{solved}</div>
              </div>
              <div className="glass rounded-xl p-3">
                <div className="text-[10px] text-[var(--text-dim)] uppercase">Misses</div>
                <div className="font-mono text-xl text-amber-400">{failed}</div>
              </div>
            </div>
            <div className="text-xs text-[var(--text-dim)]">
              Rating band ~{puzzle.rating} · {puzzle.theme}
            </div>
            <button type="button" className="btn btn-secondary w-full" onClick={() => loadPuzzle()}>
              Next puzzle
            </button>
            <Link href="/play" className="btn btn-ghost w-full !text-xs">
              <Swords size={14} /> Practice vs bot
            </Link>
          </div>
        </div>
      )}

      {tab === "storm" && (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_280px] gap-6">
          <div className="max-w-[min(100%,520px)]">
            <ChessBoard
              fen={stormFen}
              interactive={stormActive}
              onMove={onStormMove}
              boardThemeId={settings.boardTheme}
              showLegalMoves={settings.showLegalMoves}
              showCoordinates={settings.coord}
            />
          </div>
          <div className="panel p-4 space-y-3">
            <div className="section-title flex items-center gap-2">
              <Timer size={12} /> Puzzle Storm · 3:00
            </div>
            <div className="text-4xl font-mono font-semibold text-amber-300">
              {Math.floor(stormLeft / 60)}:{(stormLeft % 60).toString().padStart(2, "0")}
            </div>
            <div className="text-2xl font-mono">Score {stormScore}</div>
            <div className="text-xs text-[var(--text-dim)]">Best {stormBest}</div>
            {!stormActive ? (
              <button type="button" className="btn btn-primary w-full" onClick={startStorm}>
                Start storm
              </button>
            ) : (
              <p className="text-sm text-emerald-300 animate-pulse-soft">Go go go…</p>
            )}
          </div>
        </div>
      )}

      {tab === "rush" && (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_280px] gap-6">
          <div className="max-w-[min(100%,520px)]">
            <ChessBoard
              fen={rushFen}
              interactive={rushActive}
              onMove={onRushMove}
              boardThemeId={settings.boardTheme}
              showLegalMoves={settings.showLegalMoves}
              showCoordinates={settings.coord}
            />
          </div>
          <div className="panel p-4 space-y-3">
            <div className="section-title flex items-center gap-2">
              <Zap size={12} className="text-amber-400" /> Puzzle Rush · 60s
            </div>
            <div className="text-4xl font-mono font-semibold text-rose-300">{rushLeft}s</div>
            <div className="text-2xl font-mono">Solved {rushScore}</div>
            <div className="text-xs text-[var(--text-dim)]">Session best {rushBest}</div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Wrong move skips to the next puzzle. Maximize solves in 60 seconds.
            </p>
            {!rushActive ? (
              <button type="button" className="btn btn-primary w-full" onClick={startRush}>
                Start rush
              </button>
            ) : (
              <p className="text-sm text-amber-300 animate-pulse-soft">Rush mode active</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


