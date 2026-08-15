"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Upload } from "lucide-react";
import { PhotoBoardImport } from "@/components/analyze/PhotoBoardImport";
import {
  fetchChesscomGames,
  fetchLichessGames,
  type ImportedGame,
} from "@/lib/chess/importGames";
import { saveGame } from "@/lib/storage";
import { useSettings } from "@/lib/hooks/useSettings";
import { cn } from "@/lib/utils";

type Source = "chesscom" | "lichess" | "pgn" | "photo";

const DEMOS = [
  { label: "Magnus Carlsen", user: "MagnusCarlsen", source: "lichess" as const },
  { label: "GothamChess", user: "GothamChess", source: "chesscom" as const },
  { label: "Hikaru", user: "Hikaru", source: "chesscom" as const },
];

const SAMPLE_PGN = `[Event "Aether Demo"]
[White "Player"]
[Black "Rival"]
[Result "1-0"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Nxd5 6. Nxf7 Kxf7 7. Qf3+ Ke6 8. Nc3 Ncb4 9. a3 Nxc2+ 10. Kd1 Nxa1 11. Nxd5 Kd6 12. d4 Be6 13. Bf4+ Kd7 14. Qe4 c6 15. Nc7+ Kd8 16. Qxe6 Be7 17. Nxa8 Kc8 18. Nc7 Kb8 19. Qe5+ Kc8 20. Nd5 Bd6 21. Qc3 1-0`;

export function GameImportHub({
  embedded,
  onPgn,
}: {
  embedded?: boolean;
  onPgn?: (pgn: string) => void;
}) {
  const router = useRouter();
  const { settings, update } = useSettings();
  const [source, setSource] = useState<Source>("chesscom");
  const [username, setUsername] = useState("");
  const [pgn, setPgn] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [games, setGames] = useState<ImportedGame[]>([]);
  const [savedCount, setSavedCount] = useState(0);
  const [firstSavedId, setFirstSavedId] = useState<string | null>(null);

  useEffect(() => {
    if (source === "chesscom" && settings.chesscom) setUsername(settings.chesscom);
    if (source === "lichess" && settings.lichess) setUsername(settings.lichess);
  }, [source, settings.chesscom, settings.lichess]);

  const openPgn = (text: string, meta?: { white?: string; black?: string; result?: string }) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    if (onPgn) {
      onPgn(cleaned);
      return;
    }
    const saved = saveGame({
      pgn: cleaned,
      result: meta?.result || "*",
      white: meta?.white || "White",
      black: meta?.black || "Black",
      timeControl: "imported",
      mode: "import",
    });
    // Chessigma-style full Game Review (Stockfish 18 + Sigma→Clown)
    router.push(`/review?game=${saved.id}`);
  };

  const fetchGames = async (user?: string, src?: Source) => {
    const u = (user ?? username).trim().replace(/^@/, "");
    const s = src ?? source;
    if (!u && s !== "pgn") {
      setError("Enter a username.");
      return;
    }
    setLoading(true);
    setError(null);
    setGames([]);
    try {
      if (s === "chesscom") {
        const pack = await fetchChesscomGames(u, 40);
        if (!pack.games.length) throw new Error(pack.error || "No Chess.com games found.");
        setGames(pack.games);
        update({ chesscom: u });
      } else if (s === "lichess") {
        const list = await fetchLichessGames(u, 40);
        if (!list.length) throw new Error("No Lichess games found.");
        setGames(list);
        update({ lichess: u });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Fetch failed");
    } finally {
      setLoading(false);
    }
  };

  const onFile = async (file: File | null) => {
    if (!file) return;
    const text = await file.text();
    setPgn(text);
    setSource("pgn");
  };

  return (
    <div className={cn("space-y-4", !embedded && "panel p-5 sm:p-6 glow-ring")}>
      <div className="tab-bar">
        {(
          [
            ["chesscom", "Chess.com"],
            ["lichess", "Lichess.org"],
            ["pgn", "PGN"],
            ["photo", "Photo"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={cn("tab-item", source === id && "tab-item-active")}
            onClick={() => {
              setSource(id);
              setGames([]);
              setError(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {source === "photo" ? (
        <PhotoBoardImport onPgn={(text) => openPgn(text)} />
      ) : source !== "pgn" ? (
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            className="input"
            placeholder={
              source === "chesscom" ? "Chess.com username" : "Lichess username"
            }
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void fetchGames()}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            className="btn btn-primary shrink-0"
            disabled={loading}
            onClick={() => void fetchGames()}
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : null}
            Fetch Recent Games
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <textarea
            className="input min-h-[140px] font-mono text-xs"
            placeholder="Paste PGN here…"
            value={pgn}
            onChange={(e) => setPgn(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <label className="btn btn-secondary cursor-pointer">
              <Upload size={16} />
              Upload .pgn
              <input
                type="file"
                accept=".pgn,text/plain"
                className="hidden"
                onChange={(e) => void onFile(e.target.files?.[0] ?? null)}
              />
            </label>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openPgn(pgn)}
              disabled={!pgn.trim()}
            >
              Analyze PGN
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => openPgn(SAMPLE_PGN)}
            >
              Demo game
            </button>
          </div>
        </div>
      )}

      {source !== "pgn" && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-[var(--text-dim)]">Try it out:</span>
          {DEMOS.map((d) => (
            <button
              key={d.user}
              type="button"
              className="chip"
              onClick={() => {
                setUsername(d.user);
                setSource(d.source);
                void fetchGames(d.user, d.source);
              }}
            >
              {d.label}
            </button>
          ))}
        </div>
      )}

      {error && <p className="text-sm text-[var(--danger)]">{error}</p>}

      {savedCount > 0 && (
        <p className="text-xs text-emerald-300">
          Saved {savedCount} game{savedCount === 1 ? "" : "s"} to this vault.
          {firstSavedId ? (
            <>
              {" "}
              <button
                type="button"
                className="underline"
                onClick={() => router.push(`/review?game=${firstSavedId}`)}
              >
                Review the first
              </button>
              {" · "}
              <button
                type="button"
                className="underline"
                onClick={() => router.push("/journey")}
              >
                Open journey
              </button>
            </>
          ) : null}
        </p>
      )}

      {games.length > 0 && (
        <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
          <div className="flex items-center justify-between gap-2">
            <div className="section-title">
              {games.length} recent games — pick one to review
            </div>
            <button
              type="button"
              className="btn btn-secondary !text-xs !py-1.5"
              onClick={() => {
                let first: string | null = null;
                for (const g of games) {
                  const saved = saveGame({
                    pgn: g.pgn,
                    result: g.result || "*",
                    white: g.white || "White",
                    black: g.black || "Black",
                    timeControl: g.timeClass || "imported",
                    mode: "import",
                  });
                  if (!first) first = saved.id;
                }
                setSavedCount(games.length);
                setFirstSavedId(first);
              }}
            >
              Save all to vault
            </button>
          </div>
          {games.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() =>
                openPgn(g.pgn, {
                  white: g.white,
                  black: g.black,
                  result: g.result,
                })
              }
              className="w-full text-left rounded-xl border border-white/8 px-3 py-2.5 hover:border-emerald-500/40 hover:bg-white/[0.03] transition-colors"
            >
              <div className="flex justify-between gap-2 text-sm font-medium">
                <span className="truncate">
                  {g.white}{" "}
                  <span className="text-[var(--text-dim)] font-normal">vs</span> {g.black}
                </span>
                <span className="font-mono text-amber-300 shrink-0">{g.result}</span>
              </div>
              <div className="text-[11px] text-[var(--text-dim)] mt-0.5 flex flex-wrap gap-2">
                {g.timeClass && <span className="capitalize">{g.timeClass}</span>}
                {g.opening && <span className="truncate">{g.opening}</span>}
                {g.whiteRating != null && (
                  <span className="font-mono">
                    {g.whiteRating}–{g.blackRating ?? "?"}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
