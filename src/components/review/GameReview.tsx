"use client";

import { useEffect, useMemo, useState, lazy, Suspense } from "react";
import { Loader2, FlipHorizontal2, Share2, Copy, Check } from "lucide-react";
import { useReviewStore } from "@/store/reviewStore";
import { ReviewBoard, ReviewEvalBar } from "./ReviewBoard";
import { MoveNavigator } from "./MoveNavigator";
import { ReportTab } from "./ReportTab";
import { AnalysisTab } from "./AnalysisTab";
import { KnightMark } from "@/components/chess/ChessPiece";
import { useChessHotkeys } from "@/lib/hooks/useChessHotkeys";
import { cn } from "@/lib/utils";
import { NextLoop } from "@/components/journey/NextLoop";

const InsightsTab = lazy(() =>
  import("./InsightsTab").then((m) => ({ default: m.InsightsTab })),
);

const DEMO_PGN = `[Event "Aether Demo"]
[Site "Aether"]
[White "You"]
[Black "Rival"]
[WhiteElo "1420"]
[BlackElo "1380"]
[Result "1-0"]
[ECO "C50"]
[Opening "Italian Game"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 Nxe4 8. O-O Bxc3 9. d5 Bf6 10. Re1 Ne7 11. Rxe4 d6 12. Bg5 Bxg5 13. Nxg5 O-O 14. Nxh7 Kxh7 15. Qh5+ Kg8 16. Rh4 f5 17. Qh7+ Kf7 18. Rh6 Rg8 19. Re1 Qf8 20. Bb5 Rh8 21. Qxh8 gxh6 22. Qh7+ Kf6 23. Rxe7 Qxe7 24. Qxh6+ Kf7 25. Qh7+ Kf6 26. Qh6+ Kf7 27. Qh7+ Kf8 28. Qh8+ Kf7 29. Qh7+ Ke8 30. Qh8+ Qf8 31. Qh5+ Kd8 32. Qh4+ Kc8 33. Ba6 bxa6 34. Qe7 Qxe7 35. h4 Qe1+ 36. Kh2 Qxf2 37. h5 Qxd5 38. h6 Qh5+ 39. Kg1 Qxh6 40. g4 Qxg4+ 41. Kf2 Qd4+ 42. Ke2 Qxb2+ 43. Kd3 Qxa2 44. Kc3 Qc4+ 45. Kd2 Qd4+ 46. Kc2 Qc4+ 47. Kd2 Qd4+ 48. Kc1 Qc3+ 49. Kd1 Qd3+ 50. Kc1 Qc3+ 51. Kd1 1/2-1/2`;

// shorter cleaner demo for nicer first load
const SHORT_DEMO = `[Event "Rated Blitz"]
[White "PlayerOne"]
[Black "PlayerTwo"]
[WhiteElo "1650"]
[BlackElo "1620"]
[Result "1-0"]
[ECO "B20"]
[Opening "Sicilian Defense"]

1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Be3 e5 7. Nb3 Be6 8. f3 Be7 9. Qd2 O-O 10. O-O-O Nbd7 11. g4 b5 12. g5 b4 13. Ne2 Ne8 14. f4 a5 15. f5 a4 16. fxe6 axb3 17. cxb3 fxe6 18. Kb1 Nc7 19. Ng3 d5 20. exd5 Nxd5 21. Bc4 Nxe3 22. Qxe3 Qc7 23. Bxe6+ Kh8 24. Nf5 Bc5 25. Qe4 Nf6 26. gxf6 Bxf5 27. Qxf5 gxf6 28. Rhg1 Rad8 29. Rxd8 Rxd8 30. Qg6 1-0`;

export function GameReview({
  initialPgn,
  initialPly,
}: {
  initialPgn?: string;
  /** Jump to this ply after analysis (1-based move index after move) */
  initialPly?: number;
}) {
  const status = useReviewStore((s) => s.status);
  const progress = useReviewStore((s) => s.progress);
  const progressMsg = useReviewStore((s) => s.progressMsg);
  const error = useReviewStore((s) => s.error);
  const result = useReviewStore((s) => s.result);
  const cursor = useReviewStore((s) => s.cursor);
  const tab = useReviewStore((s) => s.tab);
  const orientation = useReviewStore((s) => s.orientation);
  const showBestArrow = useReviewStore((s) => s.showBestArrow);
  const depth = useReviewStore((s) => s.depth);

  const setTab = useReviewStore((s) => s.setTab);
  const setCursor = useReviewStore((s) => s.setCursor);
  const setOrientation = useReviewStore((s) => s.setOrientation);
  const setShowBestArrow = useReviewStore((s) => s.setShowBestArrow);
  const setDepth = useReviewStore((s) => s.setDepth);
  const loadPgnAndAnalyze = useReviewStore((s) => s.loadPgnAndAnalyze);
  const fenAtCursor = useReviewStore((s) => s.fenAtCursor);
  const lastMoveAtCursor = useReviewStore((s) => s.lastMoveAtCursor);
  const arrowsAtCursor = useReviewStore((s) => s.arrowsAtCursor);

  useEffect(() => {
    if (initialPgn?.trim()) {
      void loadPgnAndAnalyze(initialPgn);
    }
  }, [initialPgn, loadPgnAndAnalyze]);

  // Deep-link to a key moment after analysis finishes
  useEffect(() => {
    if (status !== "ready" || !result || initialPly == null) return;
    const ply = Math.min(result.moves.length, Math.max(0, initialPly));
    setCursor(ply);
    setTab("analysis");
  }, [status, result, initialPly, setCursor, setTab]);

  useEffect(() => {
    if (status !== "ready" || !result) return;
    try {
      void import("@/lib/training/retryQueue").then((m) => m.harvestReviewForRetry(result));
      void import("@/lib/fairplay/signals").then(({ assessGameFairPlay }) => {
        const a = assessGameFairPlay({ moves: result.moves });
        if (a.risk === "low") return;
        void fetch("/api/fairplay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            subject: `${result.white.name} vs ${result.black.name}`,
            gameRef: result.id,
            assessment: a,
          }),
        });
      });
      void import("@/lib/analytics/events").then((m) => m.track("analysis_session"));
    } catch {
      /* */
    }
  }, [status, result]);

  useChessHotkeys({
    enabled: status === "ready",
    onLeft: () => useReviewStore.getState().step(-1),
    onRight: () => useReviewStore.getState().step(1),
    onHome: () => useReviewStore.getState().setCursor(0),
    onEnd: () => {
      const r = useReviewStore.getState().result;
      if (r) useReviewStore.getState().setCursor(r.moves.length);
    },
    onFlip: () =>
      setOrientation(orientation === "white" ? "black" : "white"),
  });

  const fen = fenAtCursor();
  const lastMove = lastMoveAtCursor();
  const arrows = arrowsAtCursor();
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [copiedPgn, setCopiedPgn] = useState(false);

  const copyPgn = async () => {
    if (!result?.pgn) return;
    try {
      await navigator.clipboard.writeText(result.pgn);
      setCopiedPgn(true);
      window.setTimeout(() => setCopiedPgn(false), 1600);
    } catch {
      /* */
    }
  };

  const shareAnalysis = async () => {
    if (!result) return;
    setSharing(true);
    setShareMsg(null);
    try {
      const r = await fetch("/api/share/analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pgn: result.pgn,
          white: result.white.name,
          black: result.black.name,
          result: result.result,
          author: "Aether",
          title: `${result.white.name} vs ${result.black.name}`,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Share failed");
      const url = `${window.location.origin}${d.url}`;
      await navigator.clipboard.writeText(url);
      setShareMsg("Link copied!");
    } catch (e) {
      setShareMsg(e instanceof Error ? e.message : "Share failed");
    } finally {
      setSharing(false);
    }
  };

  const scoreCp = useMemo(() => {
    if (!result) return 0;
    if (cursor <= 0) return result.evalGraph[0] ?? 0;
    return result.evalGraph[cursor] ?? result.moves[cursor - 1]?.evalCp ?? 0;
  }, [result, cursor]);

  if (status === "idle") {
    return (
      <IdleReview
        depth={depth}
        setDepth={setDepth}
        onAnalyze={(pgn) => void loadPgnAndAnalyze(pgn)}
        onDemo={() => void loadPgnAndAnalyze(SHORT_DEMO)}
      />
    );
  }

  if (status === "loading-engine" || status === "analyzing") {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 page-enter">
        <KnightMark className="w-24 h-24 animate-pulse-soft" />
        <div className="text-lg font-semibold">Analyzing your game…</div>
        <p className="text-sm text-[var(--text-muted)]">{progressMsg}</p>
        <div className="w-64 h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--text-dim)]">
          <Loader2 className="animate-spin" size={14} />
          Deep review · strength {depth}
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="panel p-8 text-center space-y-3 max-w-md mx-auto">
        <h2 className="text-xl font-semibold">Analysis failed</h2>
        <p className="text-sm text-[var(--danger)]">{error}</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void loadPgnAndAnalyze(SHORT_DEMO)}
        >
          Try demo game
        </button>
      </div>
    );
  }

  if (!result) return null;

  const mistakeCount = result.moves.filter((m) =>
    m.grade === "clown" || m.grade === "miss" || m.grade === "mistake" || m.grade === "bad",
  ).length;

  return (
    <div className="page-enter space-y-3">
      <NextLoop mistakeCount={mistakeCount} />
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs text-[var(--text-dim)] uppercase tracking-wider font-semibold">
            Game Review
          </div>
          <h1 className="text-lg sm:text-xl font-semibold">
            {result.white.name}{" "}
            <span className="text-[var(--text-dim)] font-normal">vs</span> {result.black.name}
          </h1>
          <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
            {result.eco ? `${result.eco} · ` : ""}
            {result.openingName}
            {" · "}
            {result.result}
            {" · "}
            Acc {result.white.accuracy.toFixed(0)}% / {result.black.accuracy.toFixed(0)}%
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn btn-ghost !p-2"
            title="Flip board"
            aria-label="Flip board"
            onClick={() =>
              setOrientation(orientation === "white" ? "black" : "white")
            }
          >
            <FlipHorizontal2 size={18} aria-hidden />
          </button>
          <button
            type="button"
            className="btn btn-secondary !text-xs !py-1.5"
            onClick={() => void copyPgn()}
            aria-label="Copy PGN"
          >
            {copiedPgn ? <Check size={14} /> : <Copy size={14} />}
            {copiedPgn ? "Copied" : "PGN"}
          </button>
          <button
            type="button"
            className="btn btn-secondary !text-xs !py-1.5"
            disabled={sharing}
            onClick={() => void shareAnalysis()}
          >
            <Share2 size={14} />
            {sharing ? "…" : "Share"}
          </button>
          <button
            type="button"
            className="btn btn-ghost !text-xs !py-1.5"
            onClick={() => {
              const c = document.createElement("canvas");
              c.width = 900;
              c.height = 460;
              const ctx = c.getContext("2d");
              if (!ctx) return;
              ctx.fillStyle = "#0d1117";
              ctx.fillRect(0, 0, 900, 460);
              ctx.fillStyle = "#81b64c";
              ctx.font = "700 22px system-ui,sans-serif";
              ctx.fillText("AETHER  ·  SIGMA / CLOWN", 36, 48);
              ctx.fillStyle = "#f0f3f6";
              ctx.font = "600 28px system-ui,sans-serif";
              ctx.fillText(`${result.white.name}  vs  ${result.black.name}`, 36, 96);
              ctx.fillStyle = "#a0a8b3";
              ctx.font = "16px ui-monospace,monospace";
              ctx.fillText(
                `${result.result}  ·  Acc ${result.white.accuracy.toFixed(0)}% / ${result.black.accuracy.toFixed(0)}%`,
                36,
                128,
              );
              ctx.fillText(result.openingName.slice(0, 64), 36, 154);
              const grades: { k: string; n: number }[] = [
                { k: "Sigma", n: result.white.counts.sigma ?? 0 },
                { k: "Clown", n: result.white.counts.clown ?? 0 },
                { k: "Best", n: result.white.counts.best ?? 0 },
                { k: "Mistake", n: result.white.counts.mistake ?? 0 },
              ];
              grades.forEach((g, i) => {
                ctx.fillStyle = "#161b22";
                ctx.fillRect(36 + i * 210, 200, 190, 120);
                ctx.fillStyle = "#81b64c";
                ctx.font = "700 36px ui-monospace,monospace";
                ctx.fillText(String(g.n), 52 + i * 210, 270);
                ctx.fillStyle = "#8b949e";
                ctx.font = "14px system-ui,sans-serif";
                ctx.fillText(g.k, 52 + i * 210, 298);
              });
              ctx.fillStyle = "#8b949e";
              ctx.font = "13px system-ui,sans-serif";
              ctx.fillText("Free unlimited review on aether-chess.vercel.app", 36, 420);
              const a = document.createElement("a");
              a.href = c.toDataURL("image/png");
              a.download = "aether-review.png";
              a.click();
            }}
          >
            Card PNG
          </button>
          <button
            type="button"
            className="btn btn-ghost !text-xs !py-1.5"
            onClick={() => useReviewStore.getState().reset()}
          >
            New
          </button>
        </div>
      </div>
      {shareMsg && (
        <p className="text-xs text-amber-300">{shareMsg}</p>
      )}

      {/* Board + nav stay compact so Next controls are always on-screen (no scroll for arrows) */}
      <div className="grid lg:grid-cols-[minmax(0,min(100%,440px))_minmax(0,1fr)] gap-3 lg:gap-4 items-start">
        <div className="space-y-2 w-full max-w-[min(100%,min(92vw,min(52dvh,420px)))] mx-auto lg:mx-0">
          <div className="flex gap-1.5 sm:gap-2 items-stretch">
            <ReviewEvalBar
              scoreCp={scoreCp}
              className="self-stretch min-h-[120px] w-6 sm:w-7 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <ReviewBoard
                fen={fen}
                orientation={orientation}
                lastMove={lastMove}
                arrows={showBestArrow ? arrows : []}
                interactive={tab === "analysis"}
                className="!max-h-[min(52dvh,420px)]"
              />
            </div>
          </div>
          {/* Sticky seek bar on small screens — never buried under huge board */}
          <div className="sticky bottom-16 lg:bottom-2 z-20">
            <MoveNavigator
              moves={result.moves}
              cursor={cursor}
              onCursor={setCursor}
              compact
            />
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#12161c] overflow-hidden flex flex-col max-h-[min(70dvh,calc(100dvh-8rem))] lg:max-h-[calc(100dvh-7rem)]">
          {/* Tabs */}
          <div className="flex border-b border-white/[0.06]">
            {(
              [
                ["report", "Report"],
                ["analysis", "Analysis"],
                ["insights", "Insights"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cn(
                  "flex-1 py-3 text-sm font-semibold transition-colors",
                  tab === id
                    ? "text-white border-b-2 border-emerald-500 bg-white/[0.03]"
                    : "text-[var(--text-dim)] hover:text-white",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="p-3 sm:p-4 overflow-y-auto flex-1">
            {tab === "report" && (
              <ReportTab
                result={result}
                onStartReview={() => {
                  setTab("analysis");
                  const bad = result.moves.findIndex(
                    (m) =>
                      m.grade === "clown" ||
                      m.grade === "bad" ||
                      m.grade === "mistake" ||
                      m.grade === "miss",
                  );
                  setCursor(bad >= 0 ? bad + 1 : 1);
                }}
                onJump={(ply) => {
                  setTab("analysis");
                  setCursor(ply);
                }}
              />
            )}
            {tab === "analysis" && (
              <AnalysisTab
                result={result}
                cursor={cursor}
                onCursor={setCursor}
                showBest={showBestArrow}
                onShowBest={() => setShowBestArrow(!showBestArrow)}
              />
            )}
            {tab === "insights" && (
              <Suspense
                fallback={
                  <div className="text-sm text-[var(--text-dim)] py-8 text-center">
                    Loading charts…
                  </div>
                }
              >
                <InsightsTab result={result} />
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function IdleReview({
  depth,
  setDepth,
  onAnalyze,
  onDemo,
}: {
  depth: number;
  setDepth: (d: number) => void;
  onAnalyze: (pgn: string) => void;
  onDemo: () => void;
}) {
  return (
    <div className="max-w-2xl mx-auto space-y-6 page-enter">
      <div className="text-center space-y-2">
        <KnightMark className="w-20 h-20 mx-auto" />
        <h1 className="text-3xl font-semibold">Game Review</h1>
        <p className="text-[var(--text-muted)] text-sm">
          Full report · Sigma → Clown grades · accuracy · best-move arrows
        </p>
      </div>
      <div className="panel p-5 space-y-3">
        <textarea
          id="review-pgn"
          className="input min-h-[160px] font-mono text-xs"
          placeholder="Paste PGN here…"
          defaultValue=""
        />
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs text-[var(--text-dim)]">Depth</span>
          {[8, 12, 14, 16, 18].map((d) => (
            <button
              key={d}
              type="button"
              className={cn("chip", depth === d && "chip-active")}
              onClick={() => setDepth(d)}
            >
              {d === 8 ? "Blunder check" : d}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-[var(--text-dim)]">
          Blunder check (8) scans fast. 14+ is a full Sigma→Clown report.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const el = document.getElementById("review-pgn") as HTMLTextAreaElement;
              onAnalyze(el?.value || SHORT_DEMO);
            }}
          >
            Analyze
          </button>
          <button type="button" className="btn btn-secondary" onClick={onDemo}>
            Demo game
          </button>
          <label className="btn btn-ghost cursor-pointer">
            Upload .pgn
            <input
              type="file"
              accept=".pgn,text/plain"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                onAnalyze(await f.text());
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}

// silence unused
void DEMO_PGN;
