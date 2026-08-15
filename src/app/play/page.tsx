"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import { useQueryParams } from "@/lib/hooks/useQueryParams";
import { Bot, EyeOff, Flag, History, RotateCcw, Undo2, Users, User, Wifi } from "lucide-react";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { PromotionPicker } from "@/components/chess/PromotionPicker";
import {
  BOT_PRESETS,
  botDelayMs,
  createTwinBot,
  type BotConfig,
} from "@/lib/chess/botPresets";
import { lazyEngineMove, lazyPickBotMove } from "@/lib/chess/botLazy";
import { TIME_CONTROLS, parseTimeControl } from "@/lib/chess/constants";
import { buildPgn, resultFromChess } from "@/lib/chess/pgn";
import {
  VARIANT_META,
  dropVariantPiece,
  initialVariantState,
  playVariantMove,
  pocketList,
  startFenForVariant,
  variantStatusLine,
  type GameVariant,
  type PocketPiece,
  type VariantState,
} from "@/lib/chess/variants";
import { useChessHotkeys } from "@/lib/hooks/useChessHotkeys";
import { ChessPiece } from "@/components/chess/ChessPiece";
import {
  applyGameResult,
  categoryFromTimeControl,
  getRatings,
} from "@/lib/chess/rating";
import { soundFromSan, playSound } from "@/lib/chess/sound";
import { useStorageEpoch } from "@/lib/hooks/useClientStorage";
import { useSettings } from "@/lib/hooks/useSettings";
import { PostGameEmotion } from "@/components/growth/PostGameEmotion";
import dynamic from "next/dynamic";
import { emitRewardToast } from "@/components/growth/ToastReward";
import { loadEngagement, trackGamePlayed } from "@/lib/engagement";
import { bumpStats, listGames, saveGame } from "@/lib/storage";
import { cn, formatRating } from "@/lib/utils";
import { NextLoop } from "@/components/journey/NextLoop";

const InstantPostGameReview = dynamic(
  () =>
    import("@/components/review/InstantPostGameReview").then((m) => m.InstantPostGameReview),
  { ssr: false },
);

type Phase = "lobby" | "playing" | "ended";
type Mode = "bot" | "twin" | "pass";

interface PendingPromotion {
  from: string;
  to: string;
  color: "w" | "b";
}

export default function PlayPage() {
  const { get } = useQueryParams();
  const twinName = get("twin");
  const twinRep = get("rep");
  const presetBot = get("bot");
  const { settings } = useSettings();

  const [phase, setPhase] = useState<Phase>("lobby");
  const [mode, setMode] = useState<Mode>("bot");
  const [timeId, setTimeId] = useState("5+0");
  const [customMin, setCustomMin] = useState(7);
  const [customInc, setCustomInc] = useState(0);
  const [rated, setRated] = useState(true);
  const [zen, setZen] = useState(false);
  const [timeOdds, setTimeOdds] = useState(0);
  const [pieceOdds, setPieceOdds] = useState<"none" | "queen" | "rook" | "knight">("none");
  const [premove, setPremove] = useState<{ from: string; to: string } | null>(null);
  const [colorChoice, setColorChoice] = useState<"white" | "black" | "random">("white");
  const [botKey, setBotKey] = useState("nova");
  const [useEngineBot, setUseEngineBot] = useState(true);
  const [variant, setVariant] = useState<GameVariant>("standard");
  const [variantState, setVariantState] = useState<VariantState>(() =>
    initialVariantState("standard"),
  );
  const variantStateRef = useRef(variantState);
  const [playerColor, setPlayerColor] = useState<"w" | "b">("w");
  const [boardOrientation, setBoardOrientation] = useState<"white" | "black" | null>(null);
  const [dropPiece, setDropPiece] = useState<PocketPiece | null>(null);
  const [fen, setFen] = useState(() => new Chess().fen());
  const [history, setHistory] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [status, setStatus] = useState("Pick a mode and start.");
  const [whiteMs, setWhiteMs] = useState(300_000);
  const [blackMs, setBlackMs] = useState(300_000);
  const [bot, setBot] = useState<BotConfig>(BOT_PRESETS.nova);
  const [reviewNote, setReviewNote] = useState<string | null>(null);
  const [ratingNote, setRatingNote] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [endedPgn, setEndedPgn] = useState<string | null>(null);
  const [lastXp, setLastXp] = useState<number | null>(null);
  const [gameWon, setGameWon] = useState(false);
  const [gameDraw, setGameDraw] = useState(false);
  const [pendingPromo, setPendingPromo] = useState<PendingPromotion | null>(null);
  const tickRef = useRef<number | null>(null);
  const historyRef = useRef<string[]>([]);
  const fenRef = useRef(fen);
  const turnRef = useRef<"w" | "b">("w");
  const lastClockPaint = useRef(0);
  const whiteMsRef = useRef(whiteMs);
  const blackMsRef = useRef(blackMs);
  const phaseRef = useRef(phase);
  const endedRef = useRef(false);
  const whiteName = settings.displayName || "You";
  const ratingCat = categoryFromTimeControl(timeId);
  const storageEpoch = useStorageEpoch();
  const myRating = useMemo(() => {
    void storageEpoch;
    if (typeof window === "undefined") return 1200;
    return getRatings()[ratingCat]?.rating ?? 1200;
  }, [ratingCat, storageEpoch]);
  const recent = useMemo(() => {
    void storageEpoch;
    if (typeof window === "undefined") return [];
    return listGames().slice(0, 6);
  }, [storageEpoch]);

  const tc = parseTimeControl(timeId);
  const ratedRef = useRef(rated);
  const snapsRef = useRef<
    { fen: string; history: string[]; vs: VariantState; last: { from: string; to: string } | null }[]
  >([]);
  const game = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);
  useEffect(() => {
    fenRef.current = fen;
    try {
      turnRef.current = new Chess(fen).turn();
    } catch {
      /* keep last turn */
    }
  }, [fen]);
  useEffect(() => {
    variantStateRef.current = variantState;
  }, [variantState]);
  useEffect(() => {
    whiteMsRef.current = whiteMs;
  }, [whiteMs]);
  useEffect(() => {
    blackMsRef.current = blackMs;
  }, [blackMs]);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    ratedRef.current = rated;
  }, [rated]);

  // Deep links (?twin= / ?bot=) after mount — avoids Suspense "Loading play…" forever
  useEffect(() => {
    if (twinName) setMode("twin");
    if (presetBot && BOT_PRESETS[presetBot]) setBotKey(presetBot);
  }, [twinName, presetBot]);

  // Prefer manual flip; otherwise follow player color (pass-and-play follows side to move)
  const orientation: "white" | "black" =
    boardOrientation ??
    (mode === "pass"
      ? game.turn() === "w"
        ? "white"
        : "black"
      : playerColor === "w"
        ? "white"
        : "black");

  const persistGame = useCallback(
    async (result: string, reason: string, moves: string[]) => {
      const blackName = mode === "pass" ? "Player 2" : bot.name;
      const white =
        mode === "pass" ? "Player 1" : playerColor === "w" ? whiteName : blackName;
      const black =
        mode === "pass" ? "Player 2" : playerColor === "b" ? whiteName : blackName;
      const pgn = buildPgn({
        moves,
        white,
        black,
        result,
        event: mode === "pass" ? "Aether Pass & Play" : "Aether Bot Match",
        timeControl: tc.id,
      });
      // Handoff for instant review + full /review without waiting on storage
      setEndedPgn(pgn);
      try {
        sessionStorage.setItem("aether.pendingReviewPgn", pgn);
      } catch {
        /* */
      }

      let accuracyWhite: number | undefined;
      let accuracyBlack: number | undefined;
      let reviewLine = reason;
      try {
        // Dynamic import — analysis package not needed until game ends
        const { classifyGame } = await import("@/lib/chess/analysis");
        const summary = classifyGame(moves);
        accuracyWhite = summary.accuracyWhite;
        accuracyBlack = summary.accuracyBlack;
        reviewLine = `Accuracy · White ${summary.accuracyWhite}% · Black ${summary.accuracyBlack}% · ${summary.criticalMoments.length} critical moments · ${reason}`;
      } catch {
        /* keep reason */
      }

      let savedIdLocal: string | null = null;
      try {
        const saved = saveGame({
          pgn,
          result,
          white,
          black,
          timeControl: tc.id,
          mode: mode === "twin" ? "twin" : mode === "pass" ? "pass" : "bot",
          accuracyWhite,
          accuracyBlack,
        });
        savedIdLocal = saved.id;
      } catch {
        /* storage full / private mode */
      }

      const youWon =
        mode === "pass"
          ? false
          : (result === "1-0" && playerColor === "w") ||
            (result === "0-1" && playerColor === "b");
      if (mode === "twin") {
        try {
          const { recordTwinResult, upsertTwin } = await import("@/lib/twin/ladder");
          upsertTwin({ name: bot.name.replace(/^Twin · /, ""), repertoire: bot.repertoire });
          recordTwinResult(
            bot.name.replace(/^Twin · /, ""),
            result === "1/2-1/2" ? "draw" : youWon ? "win" : "loss",
          );
        } catch {
          /* */
        }
      }
      const youLost =
        mode === "pass"
          ? false
          : (result === "0-1" && playerColor === "w") ||
            (result === "1-0" && playerColor === "b");
      const isDraw = result === "1/2-1/2";

      try {
        bumpStats({
          gamesPlayed: 1,
          wins: youWon ? 1 : 0,
          losses: youLost ? 1 : 0,
          draws: isDraw ? 1 : 0,
          twinSessions: mode === "twin" ? 1 : 0,
        });
      } catch {
        /* */
      }

      // All React state AFTER storage — never nested inside render/setState updaters
      setReviewNote(reviewLine);
      if (savedIdLocal) setSavedId(savedIdLocal);
      setGameWon(Boolean(youWon));
      setGameDraw(isDraw);

      try {
        const reward = trackGamePlayed();
        setLastXp(reward.gain);
        emitRewardToast({
          gain: reward.gain,
          bonus: reward.bonus,
          reason: youWon ? "Win!" : isDraw ? "Draw XP" : "Lesson XP",
        });
      } catch {
        setLastXp(null);
      }

      if (
        ratedRef.current &&
        mode !== "pass" &&
        (result === "1-0" || result === "0-1" || result === "1/2-1/2")
      ) {
        try {
          const score: 0 | 0.5 | 1 = isDraw
            ? 0.5
            : (result === "1-0" && playerColor === "w") ||
                (result === "0-1" && playerColor === "b")
              ? 1
              : 0;
          const cat = categoryFromTimeControl(tc.id);
          const upd = applyGameResult({
            category: cat,
            oppRating: bot.rating,
            score,
            oppName: bot.name,
          });
          setRatingNote(
            `${cat} ${upd.delta >= 0 ? "+" : ""}${upd.delta} → ${upd.rating}`,
          );
        } catch {
          setRatingNote(null);
        }
      } else {
        setRatingNote(ratedRef.current ? null : "Unrated — no rating change");
      }
      playSound("gameEnd", settings.sound);
    },
    [mode, bot.name, bot.rating, playerColor, whiteName, tc.id, settings.sound],
  );

  /** End game safely — never call setState during another component's render. */
  const endGame = useCallback(
    (message: string, result?: string, resigned?: "w" | "b") => {
      if (endedRef.current) return;
      endedRef.current = true;
      phaseRef.current = "ended";
      if (tickRef.current) {
        window.clearInterval(tickRef.current);
        tickRef.current = null;
      }
      // Defer all React updates + storage to a macrotask
      window.setTimeout(() => {
        try {
          setPhase("ended");
          setStatus(message);
          const c = new Chess();
          for (const san of historyRef.current) {
            try {
              c.move(san);
            } catch {
              break;
            }
          }
          const res = result ?? resultFromChess(c, resigned);
          void persistGame(res, message, historyRef.current);
        } catch (err) {
          console.error("endGame failed", err);
          setPhase("ended");
          setStatus(message);
        }
      }, 0);
    },
    [persistGame],
  );

  /** Detect checkmate / draw and show clear human message + result. */
  const checkTerminal = useCallback(
    (c: Chess) => {
      if (c.isCheckmate()) {
        const whiteMated = c.turn() === "w";
        endGame(
          whiteMated
            ? "Checkmate! Black wins."
            : "Checkmate! White wins.",
          whiteMated ? "0-1" : "1-0",
        );
        return true;
      }
      if (c.isDraw()) {
        let msg = "Draw.";
        if (c.isStalemate()) msg = "Draw by stalemate.";
        else if (c.isThreefoldRepetition()) msg = "Draw by threefold repetition.";
        else if (c.isInsufficientMaterial()) msg = "Draw — insufficient material.";
        else if (c.isDrawByFiftyMoves()) msg = "Draw by fifty-move rule.";
        endGame(msg, "1/2-1/2");
        return true;
      }
      return false;
    },
    [endGame],
  );

  const startGame = () => {
    const startFen = startFenForVariant(variant);
    let c: Chess;
    try {
      c = new Chess(startFen);
    } catch {
      c = new Chess();
    }
    let pc: "w" | "b" = "w";
    if (mode !== "pass") {
      if (colorChoice === "black") pc = "b";
      if (colorChoice === "random") pc = Math.random() > 0.5 ? "w" : "b";
    }

    let config: BotConfig = BOT_PRESETS[botKey] ?? BOT_PRESETS.nova;
    if (mode === "twin" || twinName) {
      const rep = twinRep ? decodeURIComponent(twinRep).split("|").filter(Boolean) : [];
      config = createTwinBot(twinName || "Opponent", rep, 1500);
      setMode("twin");
    }

    const vs = initialVariantState(variant);
    setVariantState(vs);
    variantStateRef.current = vs;
    if (pieceOdds !== "none" && mode !== "pass") {
      const oddsType = pieceOdds === "queen" ? "q" : pieceOdds === "rook" ? "r" : "n";
      const opp: "w" | "b" = pc === "w" ? "b" : "w";
      for (const row of c.board()) {
        let stripped = false;
        for (const p of row) {
          if (p && p.color === opp && p.type === oddsType) {
            c.remove(p.square);
            stripped = true;
            break;
          }
        }
        if (stripped) break;
      }
    }

    setBot(config);
    setPlayerColor(pc);
    setFen(c.fen());
    setHistory([]);
    historyRef.current = [];
    setLastMove(null);
    setPremove(null);
    snapsRef.current = [];
    const youExtra = timeOdds * 60_000;
    const wClock = tc.baseMs + (pc === "w" ? youExtra : 0);
    const bClock = tc.baseMs + (pc === "b" ? youExtra : 0);
    setWhiteMs(wClock);
    setBlackMs(bClock);
    setReviewNote(null);
    setRatingNote(null);
    setSavedId(null);
    setEndedPgn(null);
    setPendingPromo(null);
    setDropPiece(null);
    setBoardOrientation(null);
    endedRef.current = false;
    whiteMsRef.current = wClock;
    blackMsRef.current = bClock;
    fenRef.current = c.fen();
    phaseRef.current = "playing";
    setGameWon(false);
    setGameDraw(false);
    setLastXp(null);
    setPhase("playing");

    const vLabel = VARIANT_META[variant].label;
    const unlimitedNote = tc.id === "unlimited" ? " · ∞ no clock" : "";
    if (mode === "pass") {
      setStatus(`Pass & Play · ${vLabel}${unlimitedNote} — White to move.`);
    } else {
      setStatus(
        pc === "w"
          ? `Your move · ${vLabel}${unlimitedNote}.`
          : `${config.name} is thinking…`,
      );
    }
  };

  useChessHotkeys({
    enabled: phase === "playing" || phase === "ended",
    onFlip: () =>
      setBoardOrientation((o) => {
        const cur =
          o ??
          (mode === "pass"
            ? game.turn() === "w"
              ? "white"
              : "black"
            : playerColor === "w"
              ? "white"
              : "black");
        return cur === "white" ? "black" : "white";
      }),
    onEscape: () => setDropPiece(null),
  });

  const commitMove = (
    from: string,
    to: string,
    promotion?: "q" | "r" | "b" | "n",
  ) => {
    if (phase !== "playing" || endedRef.current || phaseRef.current !== "playing") {
      return false;
    }
    try {
      const turn = new Chess(fen).turn();
      if (mode !== "pass" && turn !== playerColor) return false;
    } catch {
      return false;
    }

    // Crazyhouse drop: from empty means pocket drop when dropPiece selected
    if (variant === "crazyhouse" && dropPiece && (!from || from === to)) {
      const drop = dropVariantPiece(fen, dropPiece, to, variantStateRef.current);
      if (!drop.ok) {
        playSound("error", settings.sound);
        return false;
      }
      setDropPiece(null);
      fenRef.current = drop.fen;
      setFen(drop.fen);
      setVariantState(drop.state);
      variantStateRef.current = drop.state;
      setHistory((h) => {
        const nh = [...h, drop.san];
        historyRef.current = nh;
        return nh;
      });
      setLastMove(null);
      if (drop.ended) {
        endGame(drop.ended, drop.result);
        return true;
      }
      try {
        if (checkTerminal(new Chess(drop.fen))) return true;
      } catch {
        /* */
      }
      if (mode === "pass") {
        setStatus(`${new Chess(drop.fen).turn() === "w" ? "White" : "Black"} to move. ${variantStatusLine(drop.state)}`);
      } else setStatus(`${bot.name} is thinking…`);
      return true;
    }

    const played = playVariantMove(
      fen,
      { from, to, promotion: promotion ?? "q" },
      variantStateRef.current,
    );
    if (!played.ok) {
      playSound("error", settings.sound);
      return false;
    }

    snapsRef.current.push({
      fen: fenRef.current,
      history: historyRef.current.slice(),
      vs: variantStateRef.current,
      last: lastMove,
    });
    fenRef.current = played.fen;
    setFen(played.fen);
    setVariantState(played.state);
    variantStateRef.current = played.state;
    setHistory((h) => {
      const nh = [...h, played.san];
      historyRef.current = nh;
      return nh;
    });
    setLastMove({ from: played.from, to: played.to });
    setPremove(null);
    soundFromSan(played.san, settings.sound);
    if (tc.id !== "unlimited") {
      try {
        // increment goes to the side that just moved
        if (played.san && new Chess(fen).turn() === "w") {
          whiteMsRef.current += tc.incrementMs;
          setWhiteMs(whiteMsRef.current);
        } else {
          blackMsRef.current += tc.incrementMs;
          setBlackMs(blackMsRef.current);
        }
      } catch {
        /* */
      }
    }

    if (played.ended) {
      endGame(played.ended, played.result);
      return true;
    }

    // Standard checkmate/draw if variant didn't flag ended
    try {
      const after = new Chess(played.fen);
      if (checkTerminal(after)) return true;
      // continue if check — status below
    } catch {
      /* */
    }

    if (mode === "pass") {
      try {
        const t = new Chess(played.fen).turn();
        const check = new Chess(played.fen).inCheck() ? " · Check!" : "";
        setStatus(
          `${t === "w" ? "White" : "Black"} to move${check}. ${variantStatusLine(played.state)}`,
        );
      } catch {
        setStatus("Move played.");
      }
    } else {
      setStatus(`${bot.name} is thinking…`);
    }
    return true;
  };

  const takeback = () => {
    if (phase !== "playing" || endedRef.current) return;
    let turn: "w" | "b" = "w";
    try {
      turn = new Chess(fenRef.current).turn();
    } catch {
      return;
    }
    const pops = mode === "pass" ? 1 : turn === playerColor ? 2 : 1;
    let snap:
      | { fen: string; history: string[]; vs: VariantState; last: { from: string; to: string } | null }
      | undefined;
    for (let i = 0; i < pops; i++) snap = snapsRef.current.pop();
    if (!snap) return;
    fenRef.current = snap.fen;
    setFen(snap.fen);
    setHistory(snap.history);
    historyRef.current = snap.history;
    setVariantState(snap.vs);
    variantStateRef.current = snap.vs;
    setLastMove(snap.last);
    setPremove(null);
    setStatus("Takeback applied.");
  };

  useEffect(() => {
    if (phase !== "playing" || !premove || !settings.premove) return;
    try {
      if (new Chess(fen).turn() !== playerColor) return;
    } catch {
      return;
    }
    const { from, to } = premove;
    setPremove(null);
    commitMove(from, to);
    // commitMove is recreated each render — only run when fen/premove change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, phase, premove, playerColor, settings.premove]);

  // Clock — never call endGame inside setState updaters (React crash + frozen board)
  useEffect(() => {
    if (phase !== "playing") {
      if (tickRef.current) window.clearInterval(tickRef.current);
      tickRef.current = null;
      return;
    }
    // Unlimited mode: no ticking flag
    if (tc.id === "unlimited") return;

    if (tickRef.current) window.clearInterval(tickRef.current);
    lastClockPaint.current = 0;
    tickRef.current = window.setInterval(() => {
      if (phaseRef.current !== "playing" || endedRef.current) return;
      const turn = turnRef.current;
      const next =
        turn === "w" ? whiteMsRef.current - 100 : blackMsRef.current - 100;
      if (turn === "w") whiteMsRef.current = Math.max(0, next);
      else blackMsRef.current = Math.max(0, next);
      if (next <= 0) {
        if (turn === "w") setWhiteMs(0);
        else setBlackMs(0);
        endGame(
          turn === "w"
            ? "Black wins on time — White's clock ran out."
            : "White wins on time — Black's clock ran out.",
          turn === "w" ? "0-1" : "1-0",
        );
        return;
      }
      const low = whiteMsRef.current < 10_000 || blackMsRef.current < 10_000;
      const now = performance.now();
      // Paint every 250ms normally; last 10s stays 100ms so flagging feels live
      if (low || now - lastClockPaint.current >= 250) {
        lastClockPaint.current = now;
        if (turn === "w") setWhiteMs(whiteMsRef.current);
        else setBlackMs(blackMsRef.current);
      }
    }, 100);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
      tickRef.current = null;
    };
  }, [phase, endGame, tc.id]);

  // Bot move — must NOT depend on clock ms (that was canceling replies every 100ms)
  useEffect(() => {
    if (phase !== "playing" || mode === "pass" || endedRef.current) return;

    let pos: Chess;
    try {
      pos = new Chess(fen);
    } catch {
      return;
    }
    if (pos.isGameOver()) {
      checkTerminal(pos);
      return;
    }
    if (pos.turn() === playerColor) return;

    let cancelled = false;
    const botTurn = pos.turn();
    const timeLeft =
      tc.id === "unlimited"
        ? 999_999
        : botTurn === "w"
          ? whiteMsRef.current
          : blackMsRef.current;
    const delay = Math.min(900, Math.max(220, botDelayMs(bot, timeLeft)));

    const t = window.setTimeout(() => {
      void (async () => {
      if (cancelled || phaseRef.current !== "playing" || endedRef.current) return;

      let current: Chess;
      try {
        current = new Chess(fenRef.current);
      } catch {
        return;
      }
      if (current.isGameOver()) {
        checkTerminal(current);
        return;
      }
      if (current.turn() === playerColor) return;

      const currentFen = current.fen();
      const sans = historyRef.current.slice();
      let move: { from: string; to: string; promotion?: string; san?: string } | null =
        null;
      try {
        move = await lazyPickBotMove(
          currentFen,
          {
            ...bot,
            // Cap depth so twin/bot never freezes the tab mid-game
            useDeepEngine: useEngineBot && bot.rating >= 2000,
            rating: Math.min(bot.rating, useEngineBot ? 2000 : 1600),
          },
          sans,
        );
      } catch {
        move = null;
      }
      if (!move) {
        try {
          move = await lazyEngineMove(currentFen, 2);
        } catch {
          move = null;
        }
      }
      if (!move) {
        const legal = current.moves({ verbose: true });
        if (!legal.length) {
          checkTerminal(current);
          return;
        }
        move = legal[Math.floor(Math.random() * legal.length)];
      }
      if (cancelled || !move || endedRef.current) return;

      let played = playVariantMove(
        currentFen,
        {
          from: move.from,
          to: move.to,
          promotion: move.promotion,
        },
        variantStateRef.current,
      );
      if (!played.ok) {
        const legal = new Chess(currentFen).moves({ verbose: true });
        if (!legal.length) {
          checkTerminal(new Chess(currentFen));
          return;
        }
        played = playVariantMove(
          currentFen,
          {
            from: legal[0].from,
            to: legal[0].to,
            promotion: legal[0].promotion,
          },
          variantStateRef.current,
        );
        if (!played.ok) return;
      }

      if (cancelled || endedRef.current) return;

      fenRef.current = played.fen;
      setFen(played.fen);
      setVariantState(played.state);
      variantStateRef.current = played.state;
      setHistory((h) => {
        const nh = [...h, played.san];
        historyRef.current = nh;
        return nh;
      });
      setLastMove({ from: played.from, to: played.to });
      soundFromSan(played.san, settings.sound);
      if (tc.id !== "unlimited") {
        if (botTurn === "w") {
          whiteMsRef.current += tc.incrementMs;
          setWhiteMs(whiteMsRef.current);
        } else {
          blackMsRef.current += tc.incrementMs;
          setBlackMs(blackMsRef.current);
        }
      }
      if (played.ended) {
        endGame(played.ended, played.result);
        return;
      }
      try {
        const after = new Chess(played.fen);
        if (checkTerminal(after)) return;
        const check = after.inCheck() ? " · Check!" : "";
        setStatus(`Your move${check}. ${variantStatusLine(played.state)}`);
      } catch {
        setStatus(`Your move. ${variantStatusLine(played.state)}`);
      }
      })();
    }, delay);

    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [
    fen,
    phase,
    mode,
    playerColor,
    bot,
    tc.incrementMs,
    tc.id,
    endGame,
    checkTerminal,
    useEngineBot,
    settings.sound,
  ]);

  const onMove = (m: { from: string; to: string; promotion?: "q" | "r" | "b" | "n" }) => {
    if (phase !== "playing" || endedRef.current) return false;
    const c = new Chess(fen);
    if (mode !== "pass" && c.turn() !== playerColor) return false;
    const piece = c.get(m.from as import("chess.js").Square);
    const isPromo =
      piece?.type === "p" &&
      ((piece.color === "w" && m.to[1] === "8") || (piece.color === "b" && m.to[1] === "1"));
    if (isPromo && !settings.autoQueen && !m.promotion) {
      setPendingPromo({ from: m.from, to: m.to, color: piece!.color });
      return true;
    }
    return commitMove(m.from, m.to, m.promotion ?? (isPromo ? "q" : undefined));
  };

  const resign = () => {
    if (mode === "pass") {
      const loser = game.turn();
      endGame(
        loser === "w" ? "Black wins — resignation." : "White wins — resignation.",
        undefined,
        loser,
      );
    } else {
      endGame(
        playerColor === "w" ? "Black wins — resignation." : "White wins — resignation.",
        undefined,
        playerColor,
      );
    }
  };

  const movePairs = useMemo(() => {
    const pairs: { n: number; w?: string; b?: string }[] = [];
    for (let i = 0; i < history.length; i += 2) {
      pairs.push({ n: i / 2 + 1, w: history[i], b: history[i + 1] });
    }
    return pairs;
  }, [history]);

  return (
    <div className="fade-up space-y-6">
      {pendingPromo && (
        <PromotionPicker
          color={pendingPromo.color}
          onPick={(p) => {
            const { from, to } = pendingPromo;
            setPendingPromo(null);
            commitMove(from, to, p);
          }}
        />
      )}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="section-title">Play</div>
          <h1 className="text-2xl sm:text-3xl font-semibold mt-1">
            {phase === "lobby"
              ? "Choose your battlefield"
              : mode === "pass"
                ? "Pass & Play"
                : bot.name}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">{status}</p>
        </div>
        {phase !== "lobby" && (
          <div className="flex gap-2">
            <button type="button" className="btn btn-secondary !py-2" onClick={() => setPhase("lobby")}>
              <RotateCcw size={16} />
              Lobby
            </button>
            {phase === "playing" && (
              <>
                <button
                  type="button"
                  className="btn btn-ghost !py-2"
                  onClick={() => setZen((z) => !z)}
                  aria-label="Zen mode"
                >
                  <EyeOff size={16} />
                  {zen ? "Exit zen" : "Zen"}
                </button>
                <button type="button" className="btn btn-secondary !py-2" onClick={takeback}>
                  <Undo2 size={16} />
                  Takeback
                </button>
                <button type="button" className="btn btn-danger !py-2" onClick={resign}>
                  <Flag size={16} />
                  Resign
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {phase === "lobby" ? (
        <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6">
          <div className="panel p-5 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <Link href="/play/live" className="chip justify-center">
                Quick match
              </Link>
              <Link href="/play/daily" className="chip justify-center">
                Correspondence
              </Link>
              <Link href="/play/live" className="chip justify-center">
                Challenges
              </Link>
              <Link href="/intelligence" className="chip justify-center">
                Prep DNA
              </Link>
            </div>
            <Link
              href="/play/live"
              className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 hover:border-emerald-400/50 transition-colors"
            >
              <Wifi className="text-emerald-300 shrink-0" size={22} />
              <div className="min-w-0">
                <div className="font-semibold text-sm text-emerald-100">Live multiplayer</div>
                <p className="text-xs text-[var(--text-muted)]">
                  Create a room · share code · play friends in real time
                </p>
              </div>
            </Link>
            <div>
              <div className="section-title mb-2">Mode</div>
              <div className="grid sm:grid-cols-3 gap-2">
                {(
                  [
                    { id: "bot" as const, label: "vs Bot", icon: Bot },
                    { id: "twin" as const, label: "Twin Bot", icon: Bot },
                    { id: "pass" as const, label: "Pass & Play", icon: Users },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={cn(
                      "rounded-2xl border p-3 text-left transition-colors",
                      mode === m.id
                        ? "border-emerald-500/40 bg-emerald-500/10"
                        : "border-white/10 hover:border-white/20",
                    )}
                  >
                    <m.icon size={18} className="text-amber-400 mb-1" />
                    <div className="font-semibold text-sm">{m.label}</div>
                  </button>
                ))}
              </div>
              {twinName && (
                <p className="text-xs text-amber-400 mt-2">Scout Twin loaded: {twinName}</p>
              )}
            </div>

            <div>
              <div className="section-title mb-2">Time control</div>
              <div className="flex flex-wrap gap-2">
                {TIME_CONTROLS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={cn("chip", timeId === t.id && "chip-active")}
                    onClick={() => setTimeId(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
                <button
                  type="button"
                  className={cn(
                    "chip",
                    !TIME_CONTROLS.some((t) => t.id === timeId) && "chip-active",
                  )}
                  onClick={() => setTimeId(`${customMin}+${customInc}`)}
                >
                  Custom {customMin}+{customInc}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-[var(--text-muted)]">
                <label className="flex items-center gap-1">
                  Min
                  <input
                    type="number"
                    min={0}
                    max={180}
                    className="input !py-1 !w-16"
                    value={customMin}
                    onChange={(e) => {
                      const n = Math.max(0, Number(e.target.value) || 0);
                      setCustomMin(n);
                      setTimeId(`${n}+${customInc}`);
                    }}
                  />
                </label>
                <label className="flex items-center gap-1">
                  Inc
                  <input
                    type="number"
                    min={0}
                    max={60}
                    className="input !py-1 !w-16"
                    value={customInc}
                    onChange={(e) => {
                      const n = Math.max(0, Number(e.target.value) || 0);
                      setCustomInc(n);
                      setTimeId(`${customMin}+${n}`);
                    }}
                  />
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    className="accent-emerald-500"
                    checked={rated}
                    onChange={(e) => setRated(e.target.checked)}
                  />
                  Rated
                </label>
              </div>
              <p className="text-xs text-[var(--text-dim)] mt-2">
                {timeId === "unlimited" ? (
                  <>
                    ∞ Unlimited — no clock flag, play at your pace. Free forever.
                  </>
                ) : (
                  <>
                    Your {categoryFromTimeControl(timeId)} rating:{" "}
                    <span className="font-mono text-amber-400">{myRating}</span>
                    {" · "}
                    <Link href="/leaderboard" className="text-amber-400 hover:underline">
                      Ladder
                    </Link>
                  </>
                )}
              </p>
            </div>

            <div>
              <div className="section-title mb-2">Variant</div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(VARIANT_META) as GameVariant[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    title={VARIANT_META[id].blurb}
                    className={cn("chip", variant === id && "chip-active")}
                    onClick={() => setVariant(id)}
                  >
                    {VARIANT_META[id].label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[var(--text-dim)] mt-2">
                {VARIANT_META[variant].blurb}
              </p>
            </div>

            {mode !== "pass" && (
              <>
                <div>
                  <div className="section-title mb-2">Your color</div>
                  <div className="flex flex-wrap gap-2">
                    {(["white", "random", "black"] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={cn("chip capitalize", colorChoice === c && "chip-active")}
                        onClick={() => setColorChoice(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="section-title mb-2">Handicap (teaching)</div>
                  <div className="flex flex-wrap gap-2">
                    {([0, 1, 3, 5] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={cn("chip", timeOdds === m && "chip-active")}
                        onClick={() => setTimeOdds(m)}
                      >
                        {m === 0 ? "Even clocks" : `+${m} min`}
                      </button>
                    ))}
                    {(["none", "queen", "rook", "knight"] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        className={cn("chip capitalize", pieceOdds === p && "chip-active")}
                        onClick={() => setPieceOdds(p)}
                      >
                        {p === "none" ? "Even material" : `Odds: ${p}`}
                      </button>
                    ))}
                  </div>
                </div>

                {mode === "bot" && (
                  <div>
                    <div className="section-title mb-2">Bot</div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {Object.entries(BOT_PRESETS).map(([key, b]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setBotKey(key)}
                          className={cn(
                            "text-left rounded-2xl border p-3 transition-colors",
                            botKey === key
                              ? "border-emerald-500/40 bg-emerald-500/10"
                              : "border-white/10 bg-white/[0.02] hover:border-white/20",
                          )}
                        >
                          <div className="font-semibold">{b.name}</div>
                          <div className="text-xs text-[var(--text-muted)] mt-0.5">
                            ~{formatRating(b.rating)} Elo · {b.style}
                          </div>
                          {b.blurb && (
                            <div className="text-[10px] text-[var(--text-dim)] mt-1 leading-snug">
                              {b.blurb}
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                    <label className="mt-3 flex items-center gap-2 text-sm text-[var(--text-muted)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={useEngineBot}
                        onChange={(e) => setUseEngineBot(e.target.checked)}
                        className="accent-emerald-500"
                      />
                      Max tournament engine (deeper search — recommended)
                    </label>
                    <p className="text-[11px] text-[var(--text-dim)] mt-2">
                      Bots use world-championship opening books + multi-ply search. Spark ≈ beginner;
                      Oracle ≈ master. If Summit feels easy, enable max engine and try Oracle.
                    </p>
                  </div>
                )}

                {mode === "twin" && !twinName && (
                  <div className="rounded-2xl border border-amber-500/25 bg-amber-600/10 p-4 text-sm text-[var(--text-muted)]">
                    Open <Link href="/scout" className="text-amber-400 underline">Scout</Link> and
                    generate a report, then click <strong>Train Twin Bot</strong>. Or start with a
                    generic twin.
                  </div>
                )}
              </>
            )}

            <button type="button" className="btn btn-primary w-full sm:w-auto" onClick={startGame}>
              Start game
            </button>
          </div>

          <div className="space-y-4">
            {recent.length > 0 && <NextLoop />}
            <div className="panel p-5 space-y-3">
              <div className="section-title flex items-center gap-2">
                <History size={12} /> Recent games
              </div>
              {recent.length === 0 && (
                <p className="text-sm text-[var(--text-dim)]">Games you finish are saved here.</p>
              )}
              <div className="space-y-2">
                {recent.map((g) => (
                  <Link
                    key={g.id}
                    href={`/review?game=${g.id}`}
                    className="block rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2 hover:border-emerald-500/30 transition-colors"
                  >
                    <div className="text-sm font-medium truncate">
                      {g.white} vs {g.black}
                    </div>
                    <div className="text-[11px] text-[var(--text-dim)]">
                      {g.result} · {g.timeControl} · {g.mode}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden opacity-90">
              <ChessBoard
                fen={new Chess().fen()}
                interactive={false}
                boardThemeId={settings.boardTheme}
                showCoordinates={settings.coord}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className={cn("grid gap-6 items-start", zen ? "" : "lg:grid-cols-[minmax(0,1fr)_320px]")}>
          <div className="space-y-3 max-w-[min(100%,560px)] mx-auto lg:mx-0 w-full">
            {(() => {
              const topColor = orientation === "white" ? "b" : "w";
              const botColor = orientation === "white" ? "w" : "b";
              const labelFor = (color: "w" | "b") => {
                if (mode === "pass") return color === "w" ? "White · P1" : "Black · P2";
                if (color === playerColor) return "You";
                return bot.name;
              };
              const ratingFor = (color: "w" | "b") =>
                mode === "pass" || color === playerColor ? 1500 : bot.rating;
              return (
                <>
                  <ClockRow
                    name={labelFor(topColor)}
                    rating={ratingFor(topColor)}
                    ms={topColor === "w" ? whiteMs : blackMs}
                    active={phase === "playing" && game.turn() === topColor}
                    you={mode !== "pass" && topColor === playerColor}
                    unlimited={tc.id === "unlimited"}
                  />
                  <ChessBoard
                    fen={fen}
                    orientation={orientation}
                    interactive={phase === "playing" && !endedRef.current}
                    lastMove={settings.highlightLastMove ? lastMove : null}
                    onMove={onMove}
                    onSquareClick={
                      dropPiece
                        ? (sq) => {
                            commitMove("", sq);
                            return true;
                          }
                        : undefined
                    }
                    boardThemeId={settings.boardTheme}
                    showLegalMoves={settings.showLegalMoves && !dropPiece}
                    showCoordinates={settings.coord}
                    allowBothSides={mode === "pass"}
                    premoveEnabled={settings.premove && mode !== "pass"}
                    premoveColor={playerColor}
                    queuedPremove={premove}
                    onPremove={(m) => setPremove({ from: m.from, to: m.to })}
                  />
                  {phase === "playing" && (
                    <p className="text-center text-xs text-[var(--text-muted)]">
                      {mode === "pass"
                        ? "Pass & play — either side moves when it is their turn."
                        : game.turn() === playerColor
                          ? "Your turn — drag or click a piece."
                          : `${bot.name} is thinking…`}
                      {game.inCheck() ? " · Check!" : ""}
                      {tc.id === "unlimited" ? " · ∞ Unlimited" : ""}
                    </p>
                  )}
                  <ClockRow
                    name={labelFor(botColor)}
                    rating={ratingFor(botColor)}
                    ms={botColor === "w" ? whiteMs : blackMs}
                    active={phase === "playing" && game.turn() === botColor}
                    you={mode !== "pass" && botColor === playerColor}
                    unlimited={tc.id === "unlimited"}
                  />
                </>
              );
            })()}
          </div>

          <div className={cn("panel p-4 space-y-4", zen && "hidden lg:hidden")}>
            {variant === "crazyhouse" && phase === "playing" && (
              <div className="space-y-2">
                <div className="section-title">Pocket (drops)</div>
                <div className="flex flex-wrap gap-1.5">
                  {pocketList(
                    variantState.pocket[
                      mode === "pass" ? game.turn() : playerColor
                    ],
                  ).map(({ type, n }) => (
                    <button
                      key={type}
                      type="button"
                      className={cn(
                        "flex items-center gap-1 rounded-lg border px-2 py-1",
                        dropPiece === type
                          ? "border-emerald-400 bg-emerald-500/15"
                          : "border-white/10",
                      )}
                      onClick={() => setDropPiece((d) => (d === type ? null : type))}
                    >
                      <ChessPiece
                        type={type}
                        color={mode === "pass" ? game.turn() : playerColor}
                        className="!w-7 !h-7"
                      />
                      <span className="font-mono text-xs">×{n}</span>
                    </button>
                  ))}
                  {pocketList(
                    variantState.pocket[
                      mode === "pass" ? game.turn() : playerColor
                    ],
                  ).length === 0 && (
                    <span className="text-xs text-[var(--text-dim)]">Empty — capture pieces</span>
                  )}
                </div>
                {dropPiece && (
                  <p className="text-[11px] text-amber-300">
                    Selected {dropPiece.toUpperCase()} — click an empty square to drop (Esc cancel)
                  </p>
                )}
              </div>
            )}
            <p className="text-[10px] text-[var(--text-dim)]">
              {variantStatusLine(variantState)}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-ghost !text-xs flex-1"
                onClick={() =>
                  setBoardOrientation((o) => {
                    const cur = o ?? (playerColor === "w" ? "white" : "black");
                    return cur === "white" ? "black" : "white";
                  })
                }
              >
                Flip board (F)
              </button>
            </div>
            <div>
              <div className="section-title">Moves</div>
              <div className="mt-2 max-h-64 overflow-y-auto font-mono text-sm space-y-1">
                {movePairs.length === 0 && (
                  <div className="text-[var(--text-dim)] text-xs">No moves yet.</div>
                )}
                {movePairs.map((p) => (
                  <div key={p.n} className="grid grid-cols-[2rem_1fr_1fr] gap-2">
                    <span className="text-[var(--text-dim)]">{p.n}.</span>
                    <span>{p.w}</span>
                    <span>{p.b}</span>
                  </div>
                ))}
              </div>
            </div>

            {phase === "ended" && (
              <div className="space-y-3">
                <div
                  className={cn(
                    "rounded-xl border p-4 space-y-1",
                    gameWon && "border-emerald-500/40 bg-emerald-500/10",
                    gameDraw && "border-white/15 bg-white/5",
                    !gameWon && !gameDraw && "border-rose-500/35 bg-rose-500/10",
                  )}
                >
                  <div className="text-lg font-semibold">
                    {gameWon
                      ? "You win!"
                      : gameDraw
                        ? "Draw"
                        : mode === "pass"
                          ? "Game over"
                          : "You lost"}
                  </div>
                  <p className="text-sm text-white">{status}</p>
                  <p className="text-xs font-mono text-amber-200/90">
                    Result:{" "}
                    {gameDraw
                      ? "½–½"
                      : status.toLowerCase().includes("white wins")
                        ? "1–0"
                        : status.toLowerCase().includes("black wins")
                          ? "0–1"
                          : gameWon
                            ? playerColor === "w"
                              ? "1–0"
                              : "0–1"
                            : playerColor === "w"
                              ? "0–1"
                              : "1–0"}
                    {ratingNote ? ` · Rating ${ratingNote}` : ""}
                  </p>
                  <p className="text-[11px] text-[var(--text-dim)]">
                    Free forever · no daily game cap · play again unlimited.
                  </p>
                </div>

                {/* Instant high-quality analysis (competitor parity) */}
                {(endedPgn || history.length > 0) && (
                  <InstantPostGameReview
                    pgn={
                      endedPgn ||
                      buildPgn({
                        moves: history,
                        white: "White",
                        black: "Black",
                        result: "*",
                        event: "Aether",
                        timeControl: tc.id,
                      })
                    }
                    sans={history}
                    playerColor={playerColor}
                    youWon={gameWon}
                    draw={gameDraw}
                    savedId={savedId}
                    resultText={status}
                  />
                )}

                <PostGameEmotion
                  won={gameWon}
                  draw={gameDraw}
                  xpGain={lastXp ?? undefined}
                  streak={loadEngagement().streak}
                  reviewHref={
                    savedId
                      ? `/review?game=${savedId}`
                      : endedPgn
                        ? `/review?pgn=${encodeURIComponent(endedPgn)}`
                        : "/review"
                  }
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-primary !py-2 !text-xs"
                    onClick={startGame}
                  >
                    Play again
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost !py-2 !text-xs"
                    onClick={() => setPhase("lobby")}
                  >
                    Lobby
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ClockRow({
  name,
  rating,
  ms,
  active,
  you,
  unlimited,
}: {
  name: string;
  rating: number;
  ms: number;
  active: boolean;
  you?: boolean;
  unlimited?: boolean;
}) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return (
    <div
      className={cn(
        "flex items-center justify-between rounded-2xl border px-3 py-2.5 transition-colors",
        active ? "border-emerald-500/40 bg-emerald-500/10" : "border-white/10 bg-white/[0.03]",
      )}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5">
          {you ? <User size={16} /> : <Bot size={16} />}
        </span>
        <div className="min-w-0">
          <div className="font-medium text-sm truncate">{name}</div>
          <div className="text-[11px] text-[var(--text-dim)]">{formatRating(rating)}</div>
        </div>
      </div>
      <div
        className={cn(
          "font-mono text-lg tabular-nums",
          unlimited
            ? "text-emerald-300"
            : ms < 15000
              ? "text-[var(--danger)]"
              : "text-white",
        )}
      >
        {unlimited ? "∞" : `${m}:${r.toString().padStart(2, "0")}`}
      </div>
    </div>
  );
}


