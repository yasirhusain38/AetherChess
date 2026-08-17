"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { BookOpen, Compass, Medal, Newspaper, Settings, Volume2, LogIn, Wifi } from "lucide-react";
import { LazyChessBoard as ChessBoard } from "@/components/chess/lazyBoard";
import { EmailCapture } from "@/components/growth/EmailCapture";
import { BOARD_THEMES } from "@/lib/chess/themes";
import { playSound } from "@/lib/chess/sound";
import { useStorageEpoch } from "@/lib/hooks/useClientStorage";
import { useSettings } from "@/lib/hooks/useSettings";
import { bumpStorageEpoch, getStats } from "@/lib/storage";
import {
  exportOwnedVault,
  importOwnedVault,
  lsGet,
  lsSet,
  wipeOwnedVault,
} from "@/lib/storage/scope";
import { cn } from "@/lib/utils";
import { LOCALE_LABEL, LOCALES } from "@/lib/i18n/messages";
import { useMemo, useState } from "react";

export default function SettingsPage() {
  const { settings, update } = useSettings();
  const { data: session } = useSession();
  const epoch = useStorageEpoch();
  const [vaultMsg, setVaultMsg] = useState<string | null>(null);
  const stats = useMemo(() => {
    void epoch;
    if (typeof window === "undefined") {
      return {
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        puzzlesSolved: 0,
        stormBest: 0,
        scoutReports: 0,
        twinSessions: 0,
      };
    }
    return getStats();
  }, [epoch]);

  return (
    <div className="fade-up space-y-6 max-w-3xl">
      <div>
        <div className="section-title">Platform</div>
        <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
          <Settings className="text-amber-400" size={28} />
          Settings
        </h1>
      </div>

      <div className="panel p-5 space-y-4">
        <div className="section-title">Account</div>
        {session?.user ? (
          <div className="flex items-center gap-3">
            {session.user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={session.user.image}
                alt=""
                className="h-12 w-12 rounded-2xl object-cover border border-white/10"
              />
            ) : (
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-amber-500 text-[#061018] font-bold">
                {(session.user.name || session.user.email || "A").charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <div className="font-semibold truncate">{session.user.name}</div>
              <div className="text-sm text-[var(--text-muted)] truncate">
                {session.user.email}
              </div>
              {session.user.provider && (
                <div className="text-[11px] text-[var(--text-dim)] capitalize mt-0.5">
                  Signed in with {session.user.provider === "email" ? "email" : session.user.provider}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-[var(--text-muted)] flex-1">
              Sign in to keep your identity across devices (OAuth + email).
            </p>
            <Link href="/login" className="btn btn-secondary !py-2">
              <LogIn size={15} />
              Log in
            </Link>
            <Link href="/signup" className="btn btn-primary !py-2">
              Sign up
            </Link>
          </div>
        )}
      </div>

      <div className="panel p-5 space-y-4">
        <div className="section-title">Profile</div>
        <label className="block space-y-1.5">
          <span className="text-sm text-[var(--text-muted)]">Display name (local)</span>
          <input
            className="input"
            value={settings.displayName}
            onChange={(e) => update({ displayName: e.target.value })}
            maxLength={24}
          />
        </label>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--text-muted)]">Country (ISO or name)</span>
            <input
              className="input"
              value={settings.country || ""}
              onChange={(e) => update({ country: e.target.value })}
              maxLength={32}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--text-muted)]">FIDE ID</span>
            <input
              className="input"
              value={settings.fideId || ""}
              onChange={(e) => update({ fideId: e.target.value })}
              maxLength={16}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--text-muted)]">Chess.com username</span>
            <input
              className="input"
              value={settings.chesscom || ""}
              onChange={(e) => update({ chesscom: e.target.value })}
              maxLength={32}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm text-[var(--text-muted)]">Lichess username</span>
            <input
              className="input"
              value={settings.lichess || ""}
              onChange={(e) => update({ lichess: e.target.value })}
              maxLength={32}
            />
          </label>
        </div>
      </div>

      <div className="panel p-5 space-y-4">
        <div className="section-title">Board theme</div>
        <div className="grid sm:grid-cols-3 gap-2">
          {BOARD_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => update({ boardTheme: t.id })}
              className={cn(
                "rounded-2xl border p-3 text-left transition-colors",
                settings.boardTheme === t.id
                  ? "border-emerald-500/40 bg-emerald-500/10"
                  : "border-white/10 hover:border-white/20",
              )}
            >
              <div className="flex h-8 rounded-lg overflow-hidden mb-2">
                <div className="flex-1" style={{ background: t.light }} />
                <div className="flex-1" style={{ background: t.dark }} />
              </div>
              <div className="text-sm font-medium">{t.name}</div>
            </button>
          ))}
        </div>
        <div className="max-w-xs">
          <ChessBoard
            fen="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
            interactive={false}
            boardThemeId={settings.boardTheme}
            showCoordinates={settings.coord}
          />
        </div>
      </div>

      <div className="panel p-5 space-y-3">
        <div className="section-title">Preferences</div>
        {(
          [
            ["sound", "Sound effects", settings.sound],
            ["showLegalMoves", "Show legal moves", settings.showLegalMoves],
            ["highlightLastMove", "Highlight last move", settings.highlightLastMove],
            ["coord", "Coordinates", settings.coord],
            ["autoQueen", "Auto-queen promotions", settings.autoQueen],
            ["animations", "Animations", settings.animations],
            ["premove", "Premoves (play vs bot)", settings.premove],
            ["moveConfirm", "Confirm each move", settings.moveConfirm],
          ] as const
        ).map(([key, label, value]) => (
          <label
            key={key}
            className="flex items-center justify-between gap-3 rounded-xl border border-white/8 px-3 py-2.5 cursor-pointer hover:bg-white/[0.03]"
          >
            <span className="text-sm">{label}</span>
            <input
              type="checkbox"
              checked={value}
              className="accent-emerald-500 h-4 w-4"
              onChange={(e) => {
                update({ [key]: e.target.checked });
                if (key === "sound" && e.target.checked) playSound("success", true);
              }}
            />
          </label>
        ))}
        <div className="rounded-xl border border-white/8 p-3 space-y-2">
          <div className="text-sm font-medium">Notification preferences</div>
          <p className="text-[11px] text-[var(--text-dim)]">
            Stored on this device. Push is only available if you install the PWA and grant the
            browser permission — we do not send spam.
          </p>
          {(
            [
              "gameInvite",
              "opponentMove",
              "trainingReminder",
              "ratingMilestone",
              "messages",
            ] as const
          ).map((k) => (
            <label key={k} className="flex justify-between text-xs">
              <span>{k}</span>
              <input
                type="checkbox"
                className="accent-emerald-500"
                defaultChecked
                onChange={(e) => {
                  const raw = JSON.parse(lsGet("aether.notifPrefs.v1") || "{}");
                  raw[k] = e.target.checked;
                  lsSet("aether.notifPrefs.v1", JSON.stringify(raw));
                }}
              />
            </label>
          ))}
        </div>
        <label className="flex items-center justify-between gap-3 rounded-xl border border-white/8 px-3 py-2.5">
          <span className="text-sm">Language</span>
          <select
            className="input !py-1 !w-auto"
            value={settings.locale || "en"}
            onChange={(e) => {
              update({ locale: e.target.value });
              document.documentElement.lang = e.target.value;
            }}
          >
            {LOCALES.map((l) => (
              <option key={l} value={l}>
                {LOCALE_LABEL[l]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center justify-between gap-3 rounded-xl border border-white/8 px-3 py-2.5 cursor-pointer hover:bg-white/[0.03]">
          <span className="text-sm">Light appearance</span>
          <input
            type="checkbox"
            checked={settings.colorScheme === "light"}
            className="accent-emerald-500 h-4 w-4"
            onChange={(e) => {
              const next = e.target.checked ? "light" : "dark";
              update({ colorScheme: next });
              document.documentElement.setAttribute("data-theme", next);
            }}
          />
        </label>
        <button
          type="button"
          className="btn btn-secondary !py-2"
          onClick={() => playSound("move", true)}
        >
          <Volume2 size={16} />
          Test sound
        </button>
      </div>

      <div className="panel p-5 space-y-3">
        <div className="section-title">Your stats (local)</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              ["Games", stats.gamesPlayed],
              ["Wins", stats.wins],
              ["Puzzles", stats.puzzlesSolved],
              ["Storm best", stats.stormBest],
              ["Scouts", stats.scoutReports],
              ["Twin", stats.twinSessions],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="glass rounded-xl p-3">
              <div className="text-[10px] uppercase text-[var(--text-dim)]">{k}</div>
              <div className="text-xl font-semibold font-mono">{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel p-5 space-y-3">
        <div className="section-title">Your data (this device)</div>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          Games, ratings, DNA inputs, and live identity live in a vault on this browser
          {session?.user ? " bound to your signed-in account." : " as a guest."}{" "}
          Signing in on a new device does not restore them — export if you need a copy. This is not
          a cloud database.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-secondary !py-2"
            onClick={() => {
              const blob = new Blob([JSON.stringify(exportOwnedVault(), null, 2)], {
                type: "application/json",
              });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = `aether-chess-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(a.href);
              setVaultMsg("Exported the vault on this device.");
            }}
          >
            Export JSON
          </button>
          <label className="btn btn-secondary !py-2 cursor-pointer">
            Restore JSON
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                try {
                  const parsed = JSON.parse(await file.text());
                  const r = importOwnedVault(parsed);
                  if (!r.ok) {
                    setVaultMsg(r.error || "Restore failed");
                    return;
                  }
                  bumpStorageEpoch();
                  window.dispatchEvent(new Event("aether-engagement"));
                  setVaultMsg(`Restored ${r.keys} key${r.keys === 1 ? "" : "s"}.`);
                } catch {
                  setVaultMsg("That file is not valid JSON.");
                }
              }}
            />
          </label>
          <button
            type="button"
            className="btn btn-ghost !py-2 border border-rose-500/30 text-rose-300"
            onClick={() => {
              const ok = window.confirm(
                "Wipe this identity’s vault on this device? Games, ratings, and DNA inputs go. Other signed-in vaults on this browser stay.",
              );
              if (!ok) return;
              const n = wipeOwnedVault();
              bumpStorageEpoch();
              window.dispatchEvent(new Event("aether-engagement"));
              setVaultMsg(`Removed ${n} stored key${n === 1 ? "" : "s"}.`);
            }}
          >
            Wipe this vault
          </button>
        </div>
        {vaultMsg && <p className="text-xs text-emerald-300">{vaultMsg}</p>}
      </div>

      <EmailCapture />

      <div className="panel p-5 space-y-3">
        <div className="section-title">More</div>
        <div className="grid sm:grid-cols-2 gap-2">
          <Link href="/play/live" className="btn btn-secondary justify-start">
            <Wifi size={16} /> Live multiplayer
          </Link>
          <Link href="/profile" className="btn btn-secondary justify-start">
            <Medal size={16} /> Profile
          </Link>
          <Link href="/games" className="btn btn-secondary justify-start">
            Game database
          </Link>
          <Link href="/arena" className="btn btn-secondary justify-start">
            Arenas
          </Link>
          <Link href="/leaderboard" className="btn btn-secondary justify-start">
            <Medal size={16} /> Leaderboard & friends
          </Link>
          <Link href="/blog" className="btn btn-secondary justify-start">
            <Newspaper size={16} /> Blog & guides
          </Link>
          <Link href="/explore" className="btn btn-secondary justify-start">
            <Compass size={16} /> Opening explorer
          </Link>
          <Link href="/studies" className="btn btn-secondary justify-start">
            <BookOpen size={16} /> Studies
          </Link>
          <Link href="/train?mode=storm" className="btn btn-secondary justify-start">
            Puzzle Storm
          </Link>
          <Link href="/analyze" className="btn btn-secondary justify-start">
            Analyze games
          </Link>
          <Link href="/tournaments" className="btn btn-secondary justify-start">
            Tournaments
          </Link>
          <Link href="/clubs" className="btn btn-secondary justify-start">
            Clubs
          </Link>
          <Link href="/watch" className="btn btn-secondary justify-start">
            Watch party
          </Link>
        </div>
      </div>
    </div>
  );
}
