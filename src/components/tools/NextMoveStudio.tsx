"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  FlipHorizontal2,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { useChessHotkeys } from "@/lib/hooks/useChessHotkeys";
import { useSettings } from "@/lib/hooks/useSettings";
import { OpeningPracticePicker } from "@/components/tools/OpeningPracticePicker";
import { findEcoByCode, nameAfterMove, type EcoEntry } from "@/lib/chess/ecoLookup";
import { openingDetailFromSans } from "@/lib/chess/openingName";
import { originForName } from "@/lib/chess/openingOrigins";
import { soundFromSan } from "@/lib/chess/sound";
import {
  formatEngineEval,
  getStockfish,
  type EngineInfo,
  type EngineLine,
} from "@/lib/engine/stockfishClient";
import { cn } from "@/lib/utils";

const START = new Chess().fen();
const SESSION_KEY = "aether:next-move:v1";

function isStartFen(fen: string) {
  const a = fen.trim().split(/\s+/).slice(0, 4).join(" ");
  const b = START.split(/\s+/).slice(0, 4).join(" ");
  return a === b;
}

type BookMove = {
  san: string;
  uci: string;
  games: number;
  white: number;
  draws: number;
  black: number;
};

type WorldGame = {
  id?: string;
  winner?: string | null;
  year?: number;
  month?: string;
  white?: { name?: string; rating?: number };
  black?: { name?: string; rating?: number };
};

function pos(startFen: string, sans: string[], ply: number) {
  const c = new Chess(startFen);
  for (const san of sans.slice(0, ply)) {
    try {
      c.move(san);
    } catch {
      break;
    }
  }
  return c;
}

function lastMv(startFen: string, sans: string[], ply: number) {
  if (ply <= 0) return null;
  const c = pos(startFen, sans, ply - 1);
  try {
    const m = c.move(sans[ply - 1]);
    return m ? { from: m.from, to: m.to } : null;
  } catch {
    return null;
  }
}

function uciToSan(fen: string, uci: string): string | null {
  try {
    const c = new Chess(fen);
    const m = c.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: (uci[4] as "q" | "r" | "b" | "n") || undefined,
    });
    return m?.san ?? null;
  } catch {
    return null;
  }
}

function formatPgn(sans: string[]) {
  return sans
    .map((s, i) => (i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ${s}` : s))
    .join(" ");
}

function parseSans(input: string): string[] {
  return input
    .replace(/\{[^}]*\}/g, " ")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\$\d+/g, " ")
    .replace(/\d+\.(\.\.)?/g, " ")
    .replace(/1-0|0-1|1\/2-1\/2|\*/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function applySansFrom(startFen: string, tokens: string[]): string[] {
  const c = new Chess(startFen);
  const out: string[] = [];
  for (const t of tokens) {
    try {
      const m = c.move(t);
      if (!m) break;
      out.push(m.san);
    } catch {
      break;
    }
  }
  return out;
}

function lineSan(fen: string, line: EngineLine): string | null {
  return line.pv[0] ? uciToSan(fen, line.pv[0]) : null;
}

export function NextMoveStudio() {
  const { settings } = useSettings();
  const [startFen, setStartFen] = useState(START);
  const [sans, setSans] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [engineOn, setEngineOn] = useState(true);
  const [deep, setDeep] = useState(false);
  const [engine, setEngine] = useState<EngineInfo | null>(null);
  const [engineBusy, setEngineBusy] = useState(false);
  const [engineLabel, setEngineLabel] = useState("Stockfish 18");
  const [book, setBook] = useState<BookMove[]>([]);
  const [bookOpening, setBookOpening] = useState<{ eco?: string; name?: string } | null>(null);
  const [worldGames, setWorldGames] = useState<WorldGame[]>([]);
  const [bookSource, setBookSource] = useState<"masters" | "lichess">("masters");
  const [bookLoading, setBookLoading] = useState(false);
  const [fenInput, setFenInput] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const gen = useRef(0);

  const game = useMemo(() => pos(startFen, sans, cursor), [startFen, sans, cursor]);
  const fen = game.fen();
  const lastMove = useMemo(() => lastMv(startFen, sans, cursor), [startFen, sans, cursor]);
  const turn = game.turn();
  const namedFromStart = isStartFen(startFen);
  const played = useMemo(() => sans.slice(0, cursor), [sans, cursor]);
  const resolved = useMemo(
    () =>
      namedFromStart
        ? openingDetailFromSans(played, bookOpening)
        : {
            name: bookOpening?.name || "Custom position",
            family: bookOpening?.name || "Custom position",
            variation: null as string | null,
            eco: bookOpening?.eco,
            ply: played.length,
            white: {
              name: bookOpening?.name || "Custom position",
              family: bookOpening?.name || "Custom position",
              variation: null,
              ply: played.length,
            },
            black: {
              name: bookOpening?.name || "Custom position",
              family: bookOpening?.name || "Custom position",
              variation: null,
              ply: played.length,
            },
          },
    [namedFromStart, played, bookOpening],
  );
  const openingName = bookOpening?.name || resolved.name;
  const openingEco = bookOpening?.eco || resolved.eco;
  const openingSplit = useMemo(() => {
    const i = openingName.indexOf(":");
    return i < 0
      ? { family: openingName, variation: resolved.variation }
      : { family: openingName.slice(0, i).trim(), variation: openingName.slice(i + 1).trim() };
  }, [openingName, resolved.variation]);
  const lastSan = cursor > 0 ? sans[cursor - 1] : null;
  const lastBy = lastSan ? (cursor % 2 === 1 ? "White" : "Black") : null;
  const bestSan = engine?.pv[0] ? uciToSan(fen, engine.pv[0]) : null;
  const legalSans = useMemo(() => (game.isGameOver() ? [] : game.moves()), [game]);
  const bookSans = useMemo(() => new Set(book.map((m) => m.san)), [book]);
  const engineSans = useMemo(() => {
    const out: { san: string; line: EngineLine }[] = [];
    for (const line of engine?.lines ?? []) {
      const san = lineSan(fen, line);
      if (san) out.push({ san, line });
    }
    return out;
  }, [engine, fen]);
  const otherLegal = useMemo(
    () => legalSans.filter((s) => !bookSans.has(s) && !engineSans.some((e) => e.san === s)),
    [legalSans, bookSans, engineSans],
  );
  const viewingPast = cursor < sans.length;

  const applySan = useCallback(
    (san: string) => {
      const c = pos(startFen, sans, cursor);
      let moved;
      try {
        moved = c.move(san);
      } catch {
        return false;
      }
      if (!moved) return false;
      soundFromSan(moved.san, settings.sound);
      const next = [...sans.slice(0, cursor), moved.san];
      setSans(next);
      setCursor(next.length);
      setMsg(null);
      return true;
    },
    [startFen, sans, cursor, settings.sound],
  );

  const onBoardMove = (m: { from: string; to: string; promotion?: string }) => {
    const c = pos(startFen, sans, cursor);
    let moved;
    try {
      moved = c.move({
        from: m.from,
        to: m.to,
        promotion: (m.promotion as "q") || undefined,
      });
    } catch {
      return false;
    }
    if (!moved) return false;
    soundFromSan(moved.san, settings.sound);
    const next = [...sans.slice(0, cursor), moved.san];
    setSans(next);
    setCursor(next.length);
    setMsg(null);
    return true;
  };

  const undo = () => setCursor((c) => Math.max(0, c - 1));
  const redo = () => setCursor((c) => Math.min(sans.length, c + 1));
  const reset = () => {
    setStartFen(START);
    setSans([]);
    setCursor(0);
    setFenInput("");
    setEngine(null);
    setMsg(null);
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* */
    }
  };

  useChessHotkeys({
    onLeft: undo,
    onRight: redo,
    onHome: () => setCursor(0),
    onEnd: () => setCursor(sans.length),
    onFlip: () => setOrientation((o) => (o === "white" ? "black" : "white")),
  });

  useEffect(() => {
    if (hydrated) return;
    try {
      const q = new URLSearchParams(window.location.search);
      const fenQ = q.get("fen");
      const pgnQ = q.get("pgn") || q.get("moves");
      const ecoQ = q.get("eco");
      if (ecoQ && !fenQ && !pgnQ) {
        const hit = findEcoByCode(ecoQ);
        if (hit) {
          setStartFen(START);
          setSans(hit.sans);
          setCursor(hit.sans.length);
          setHydrated(true);
          return;
        }
      }
      if (fenQ) {
        const c = new Chess(fenQ.trim());
        const start = c.fen();
        const rest = pgnQ ? applySansFrom(start, parseSans(pgnQ)) : [];
        setStartFen(start);
        setSans(rest);
        setCursor(rest.length);
        setHydrated(true);
        return;
      }
      if (pgnQ) {
        const rest = applySansFrom(START, parseSans(pgnQ));
        setSans(rest);
        setCursor(rest.length);
        setHydrated(true);
        return;
      }
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (raw) {
        const d = JSON.parse(raw) as { startFen?: string; sans?: string[]; cursor?: number };
        if (d.startFen) {
          const c = new Chess(d.startFen);
          const rest = applySansFrom(c.fen(), d.sans || []);
          setStartFen(c.fen());
          setSans(rest);
          setCursor(Math.min(d.cursor ?? rest.length, rest.length));
        }
      }
    } catch {
      /* */
    }
    setHydrated(true);
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ startFen, sans, cursor }));
    } catch {
      /* */
    }
  }, [hydrated, startFen, sans, cursor]);

  useEffect(() => {
    let cancelled = false;
    setBookLoading(true);
    const qs = new URLSearchParams({ fen, source: bookSource });
    void fetch(`/api/explorer/opening?${qs}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setBook((d.moves || []).slice(0, 20));
        setBookOpening(d.opening || null);
        const games = [...(d.topGames || []), ...(d.recentGames || [])];
        const seen = new Set<string>();
        const uniq: WorldGame[] = [];
        for (const g of games) {
          const k = g.id || `${g.white?.name}-${g.black?.name}-${g.year}-${g.month}`;
          if (seen.has(k)) continue;
          seen.add(k);
          uniq.push(g);
        }
        setWorldGames(uniq.slice(0, 10));
      })
      .catch(() => {
        if (!cancelled) {
          setBook([]);
          setBookOpening(null);
          setWorldGames([]);
        }
      })
      .finally(() => {
        if (!cancelled) setBookLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fen, bookSource]);

  useEffect(() => {
    if (!engineOn || game.isGameOver()) {
      setEngine(null);
      setEngineBusy(false);
      return;
    }
    const id = ++gen.current;
    setEngineBusy(true);
    const sf = getStockfish();
    setEngineLabel(sf.label);
    void sf
      .init()
      .then(() =>
        sf.analyzeFen(fen, {
          movetime: deep ? 2500 : 900,
          multipv: 3,
          onPartial: (info) => {
            if (gen.current === id) setEngine({ ...info });
          },
        }),
      )
      .then((info) => {
        if (gen.current === id) {
          setEngine(info);
          setEngineBusy(false);
        }
      })
      .catch(() => {
        if (gen.current === id) setEngineBusy(false);
      });
    return () => {
      try {
        getStockfish().stop();
      } catch {
        /* */
      }
    };
  }, [fen, engineOn, deep, game]);

  const loadFen = () => {
    try {
      const c = new Chess(fenInput.trim());
      setStartFen(c.fen());
      setSans([]);
      setCursor(0);
      setEngine(null);
      setMsg(c.fen() === START ? "Starting position." : "Position loaded. Play any legal move.");
    } catch {
      setMsg("That FEN is not a legal position.");
    }
  };

  const copy = async (text: string, ok: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setMsg(ok);
    } catch {
      setMsg("Could not copy.");
    }
  };

  const over = game.isGameOver();
  const status = over
    ? game.isCheckmate()
      ? "Checkmate"
      : game.isStalemate()
        ? "Stalemate"
        : "Draw"
    : game.inCheck()
      ? `${turn === "w" ? "White" : "Black"} is in check`
      : `${turn === "w" ? "White" : "Black"} to move`;

  return (
    <div className="space-y-6 page-enter">
      <header className="space-y-2">
        <div className="section-title flex items-center gap-2">
          <Compass size={12} /> Next move
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold">What should I play next?</h1>
        <p className="text-sm text-[var(--text-muted)] max-w-2xl leading-relaxed">
          Play any legal move — including a surprise from your opponent. Stockfish 18 names the
          best reply. The full official opening and variation name updates from the world ECO book
          as you go. Back, Next, or pick a line to practice.
        </p>
      </header>

      <OpeningPracticePicker
        onPick={(entry: EcoEntry) => {
          setStartFen(START);
          setSans(entry.sans);
          setCursor(entry.sans.length);
          setEngine(null);
          setMsg(`Practicing ${entry.name}.`);
        }}
      />

      <div className="grid lg:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">
        <div className="space-y-3 max-w-[min(100%,560px)]">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-amber-300">{openingEco || "—"}</div>
              <div className="text-sm font-semibold leading-snug">{openingName}</div>
              {openingSplit.variation && (
                <div className="text-xs text-emerald-300/90 mt-0.5">
                  Variation · {openingSplit.variation}
                </div>
              )}
              <div className="text-xs text-[var(--text-dim)] mt-1 space-y-0.5">
                <div>
                  <span className="text-[var(--text-muted)]">White · </span>
                  {resolved.white.name}
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Black · </span>
                  {resolved.black.name}
                </div>
              </div>
              {(() => {
                const origin = originForName(openingName) || originForName(resolved.white.name) || originForName(resolved.black.name);
                const earliest = worldGames
                  .map((g) => g.year)
                  .filter((y): y is number => typeof y === "number")
                  .sort((a, b) => a - b)[0];
                if (!origin && !earliest) return null;
                return (
                  <div className="text-xs text-amber-200/90 mt-1.5 leading-snug space-y-0.5">
                    {origin && (
                      <div>
                        Known since {origin.year} · {origin.who}
                        {origin.game ? ` · ${origin.game}` : ""}
                      </div>
                    )}
                    {earliest && (
                      <div className="text-[var(--text-dim)]">
                        This position in the world database from {earliest}
                      </div>
                    )}
                  </div>
                );
              })()}
              <div className="text-xs text-[var(--text-dim)] mt-1">{status}</div>
            </div>
            <button
              type="button"
              className="btn btn-ghost !p-2"
              aria-label="Flip board"
              onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}
            >
              <FlipHorizontal2 size={16} />
            </button>
          </div>
          <ChessBoard
            fen={fen}
            lastMove={lastMove}
            onMove={onBoardMove}
            orientation={orientation}
            allowBothSides
            boardThemeId={settings.boardTheme}
            showLegalMoves={settings.showLegalMoves}
            showCoordinates={settings.coord}
            highlightSquares={
              bestSan && engineOn && engine?.pv[0] && engine.pv[0].length >= 4
                ? [engine.pv[0].slice(0, 2), engine.pv[0].slice(2, 4)]
                : undefined
            }
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-secondary !text-sm" onClick={undo} disabled={cursor === 0}>
              <ChevronLeft size={16} /> Back
            </button>
            <button
              type="button"
              className="btn btn-secondary !text-sm"
              onClick={redo}
              disabled={cursor >= sans.length}
            >
              Next <ChevronRight size={16} />
            </button>
            <button type="button" className="btn btn-ghost !text-sm" onClick={reset}>
              <RotateCcw size={14} /> Start
            </button>
            <button
              type="button"
              className="btn btn-primary !text-sm"
              onClick={() => bestSan && applySan(bestSan)}
              disabled={!bestSan || over}
            >
              Play {bestSan || "best"}
            </button>
          </div>
          {viewingPast && (
            <p className="text-xs text-amber-300">
              Viewing an earlier move. A new move here starts a different variation.
            </p>
          )}
          <p className="text-[11px] text-[var(--text-dim)]">
            Arrow keys back/next · F flips · click any move in the list to jump there.
          </p>
        </div>

        <div className="space-y-4">
          <div className="panel p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="section-title">Stockfish 18</div>
              <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  className="accent-emerald-500"
                  checked={engineOn}
                  onChange={(e) => setEngineOn(e.target.checked)}
                />
                On
              </label>
            </div>
            <p className="text-[11px] text-[var(--text-dim)]">
              {engineLabel} runs in your browser. If they play something unexpected, make that
              move on the board — the reply updates immediately.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                className={cn("chip", !deep && "chip-active")}
                onClick={() => setDeep(false)}
              >
                Instant
              </button>
              <button
                type="button"
                className={cn("chip", deep && "chip-active")}
                onClick={() => setDeep(true)}
              >
                Deeper
              </button>
            </div>
            {over ? (
              <p className="text-sm">{status}. Undo to try another reply.</p>
            ) : engineOn ? (
              <div className="space-y-2">
                <div className="glass rounded-xl p-4 text-center space-y-1">
                  <div className="text-[10px] uppercase text-[var(--text-dim)]">
                    {lastSan && lastBy
                      ? `${lastBy} played ${lastSan}. ${turn === "w" ? "White" : "Black"} should play`
                      : `Best move for ${turn === "w" ? "White" : "Black"}`}
                  </div>
                  <div className="text-3xl font-mono font-semibold text-emerald-300">
                    {bestSan || (engineBusy ? "…" : "—")}
                  </div>
                  <div className="text-sm text-[var(--text-muted)]">
                    {formatEngineEval(engine?.scoreCp ?? null, engine?.mate ?? null, turn === "w")}
                    {engine?.depth ? ` · depth ${engine.depth}` : ""}
                    {engineBusy && (
                      <Loader2 size={12} className="inline ml-1.5 animate-spin align-[-2px]" />
                    )}
                  </div>
                </div>
                {engineSans.length > 1 && (
                  <ul className="space-y-1">
                    {engineSans.map(({ san, line }, i) => (
                      <li key={`${line.multipv}-${san}`}>
                        <button
                          type="button"
                          className={cn(
                            "w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm hover:bg-white/5",
                            i === 0 && "bg-emerald-500/10",
                          )}
                          onClick={() => applySan(san)}
                        >
                          <span className="font-mono font-semibold">
                            <span className="text-[10px] text-[var(--text-dim)] mr-1.5 font-sans">
                              {i + 1}.
                            </span>
                            {san}
                          </span>
                          <span className="text-[11px] font-mono text-[var(--text-dim)]">
                            {formatEngineEval(line.scoreCp, line.mate, turn === "w")}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">Engine off — book and legal moves still listed.</p>
            )}
          </div>

          <div className="panel p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="section-title">World book</div>
              <div className="flex gap-1">
                <button
                  type="button"
                  className={cn("chip !text-[10px] !py-0.5", bookSource === "masters" && "chip-active")}
                  onClick={() => setBookSource("masters")}
                >
                  Masters
                </button>
                <button
                  type="button"
                  className={cn("chip !text-[10px] !py-0.5", bookSource === "lichess" && "chip-active")}
                  onClick={() => setBookSource("lichess")}
                >
                  Lichess
                </button>
              </div>
            </div>
            <p className="text-[11px] text-[var(--text-dim)]">
              Published games in this position — every named opening and variation as it appears
              in the world database. A move with no games is still legal.
            </p>
            {bookLoading && (
              <p className="text-xs text-[var(--text-dim)]">Loading the world book…</p>
            )}
            {!bookLoading && book.length === 0 && (
              <p className="text-xs text-[var(--text-muted)]">
                No master games at this point. Any legal move is still allowed — Stockfish will
                score it.
              </p>
            )}
            <ul className="space-y-1 max-h-64 overflow-y-auto">
              {book.map((m) => {
                const t = m.white + m.draws + m.black || 1;
                const isBest = bestSan === m.san;
                const nextName = namedFromStart ? nameAfterMove(played, m.san) : null;
                return (
                  <li key={m.uci || m.san}>
                    <button
                      type="button"
                      className={cn(
                        "w-full text-left rounded-lg px-2 py-1.5 hover:bg-white/5",
                        isBest && "bg-emerald-500/10",
                      )}
                      onClick={() => applySan(m.san)}
                    >
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-mono font-semibold">
                          {m.san}
                          {isBest && (
                            <span className="ml-1.5 text-[10px] text-emerald-300 font-sans">
                              engine
                            </span>
                          )}
                        </span>
                        <span className="text-[11px] text-[var(--text-dim)] font-mono">
                          {m.games.toLocaleString()}
                        </span>
                      </div>
                      {nextName && (
                        <div className="text-[11px] text-[var(--text-muted)] leading-snug mt-0.5">
                          {nextName.eco && (
                            <span className="font-mono text-amber-300/80 mr-1">{nextName.eco}</span>
                          )}
                          {nextName.name}
                        </div>
                      )}
                      <div className="flex h-1.5 mt-1 rounded-full overflow-hidden bg-white/10">
                        <div className="bg-white/85" style={{ width: `${(m.white / t) * 100}%` }} />
                        <div className="bg-white/30" style={{ width: `${(m.draws / t) * 100}%` }} />
                        <div
                          className="bg-emerald-600/80"
                          style={{ width: `${(m.black / t) * 100}%` }}
                        />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="panel p-4 space-y-2">
            <div className="section-title">Every legal move</div>
            <p className="text-[11px] text-[var(--text-dim)]">
              Click any move. That becomes the position. Stockfish then tells you what to play next.
            </p>
            {legalSans.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">{status}.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {legalSans.map((s) => {
                  const isBest = bestSan === s;
                  const inBook = bookSans.has(s);
                  const nextName = namedFromStart ? nameAfterMove(played, s) : null;
                  return (
                    <button
                      key={s}
                      type="button"
                      title={nextName?.name || s}
                      className={cn(
                        "chip !text-xs font-mono",
                        isBest && "chip-active",
                        !isBest && inBook && "border-emerald-500/30",
                      )}
                      onClick={() => applySan(s)}
                    >
                      {s}
                      {nextName?.variation && (
                        <span className="ml-1 font-sans font-normal text-[10px] text-[var(--text-dim)]">
                          {nextName.variation}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
            {otherLegal.length > 0 && book.length > 0 && (
              <p className="text-[10px] text-[var(--text-dim)]">
                Highlighted = engine. Border = seen in the world book. The rest are rarer sidelines.
              </p>
            )}
          </div>

          <div className="panel p-4 space-y-2">
            <div className="section-title">Year and players</div>
            {(() => {
              const origin =
                originForName(openingName) ||
                originForName(resolved.white.name) ||
                originForName(resolved.black.name);
              return origin ? (
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  <span className="text-amber-200">{origin.year}</span> · {origin.who}. {origin.note}
                </p>
              ) : (
                <p className="text-[11px] text-[var(--text-dim)]">
                  No first-publication year on file for this line. Games below are real scores from
                  the {bookSource} database.
                </p>
              );
            })()}
            {worldGames.length === 0 && (
              <p className="text-[11px] text-[var(--text-dim)]">
                No published games at this exact position yet. Make a book move to see who played it
                and in which year.
              </p>
            )}
            <ul className="space-y-1.5">
              {worldGames.map((g, i) => {
                const w = g.white?.name || "White";
                const b = g.black?.name || "Black";
                const wr = g.white?.rating ? ` (${g.white.rating})` : "";
                const br = g.black?.rating ? ` (${g.black.rating})` : "";
                const result =
                  g.winner === "white" ? "1–0" : g.winner === "black" ? "0–1" : "½–½";
                const when = g.month || (g.year ? String(g.year) : "year unknown");
                const href = g.id ? `https://lichess.org/${g.id}` : null;
                const inner = (
                  <>
                    <div className="flex justify-between gap-2 text-sm">
                      <span className="truncate">
                        {w}
                        {wr} — {b}
                        {br}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-dim)] shrink-0">
                        {result}
                      </span>
                    </div>
                    <div className="text-[11px] text-amber-200/90">{when}</div>
                  </>
                );
                return (
                  <li key={g.id || `${w}-${b}-${when}-${i}`}>
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-lg px-2 py-1.5 hover:bg-white/5"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className="rounded-lg px-2 py-1.5">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="panel p-4 space-y-2">
            <div className="section-title">Moves</div>
            <div className="flex flex-wrap gap-x-1 gap-y-1 font-mono text-xs min-h-[2.5rem] leading-relaxed">
              {cursor === 0 && sans.length === 0 ? (
                <span className="text-[var(--text-muted)] font-sans">
                  Starting position — make a move.
                </span>
              ) : (
                sans.map((s, i) => (
                  <button
                    key={`${i}-${s}`}
                    type="button"
                    className={cn(
                      "rounded px-1 py-0.5 hover:bg-white/10",
                      i < cursor ? "text-[var(--text-muted)]" : "text-[var(--text-dim)]",
                      i === cursor - 1 && "bg-emerald-500/15 text-emerald-200",
                    )}
                    onClick={() => setCursor(i + 1)}
                  >
                    {i % 2 === 0 && (
                      <span className="text-[var(--text-dim)] mr-0.5">{Math.floor(i / 2) + 1}.</span>
                    )}
                    {s}
                  </button>
                ))
              )}
              {cursor === 0 && sans.length > 0 && (
                <button
                  type="button"
                  className="rounded px-1 py-0.5 text-[10px] text-amber-300 hover:bg-white/10 font-sans"
                  onClick={() => setCursor(0)}
                >
                  start
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-ghost !text-xs"
                onClick={() => void copy(fen, "FEN copied.")}
              >
                Copy FEN
              </button>
              <button
                type="button"
                className="btn btn-ghost !text-xs"
                onClick={() => void copy(formatPgn(sans.slice(0, cursor)), "Moves copied.")}
              >
                Copy moves
              </button>
              {cursor > 0 && namedFromStart && (
                <Link
                  href={`/review?pgn=${encodeURIComponent(formatPgn(sans.slice(0, cursor)))}`}
                  className="btn btn-ghost !text-xs"
                >
                  <Sparkles size={12} /> Review
                </Link>
              )}
            </div>
            <label className="block space-y-1 pt-1">
              <span className="text-[10px] uppercase text-[var(--text-dim)]">Load FEN</span>
              <div className="flex gap-2">
                <input
                  className="input !py-1.5 font-mono text-xs"
                  value={fenInput}
                  onChange={(e) => setFenInput(e.target.value)}
                  placeholder="Paste a position…"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") loadFen();
                  }}
                />
                <button type="button" className="btn btn-secondary !text-xs" onClick={loadFen}>
                  Load
                </button>
              </div>
            </label>
            {msg && <p className="text-xs text-amber-300">{msg}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
