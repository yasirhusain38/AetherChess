"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Medal, UserPlus, Copy, Check } from "lucide-react";
import { getRatings } from "@/lib/chess/rating";
import { loadEngagement } from "@/lib/engagement";
import { useSettings } from "@/lib/hooks/useSettings";
import { getStats } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Profile = {
  code: string;
  name: string;
  rating: number;
  xp: number;
  streak: number;
  games: number;
};

const FRIENDS_KEY = "aether.friends.codes.v1";
const MY_CODE_KEY = "aether.friendCode";

export default function LeaderboardPage() {
  const { settings } = useSettings();
  const [board, setBoard] = useState<Profile[]>([]);
  const [friends, setFriends] = useState<Profile[]>([]);
  const [myCode, setMyCode] = useState("");
  const [addCode, setAddCode] = useState("");
  const [tab, setTab] = useState<"global" | "friends">("global");
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const publishMe = useCallback(async () => {
    const eng = loadEngagement();
    const stats = getStats();
    const rating = getRatings().blitz.rating;
    let code = localStorage.getItem(MY_CODE_KEY) || "";
    const r = await fetch("/api/social/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: code || undefined,
        name: settings.displayName || "Player",
        rating,
        xp: eng.xp,
        streak: eng.streak,
        games: stats.gamesPlayed,
      }),
    });
    const d = await r.json();
    if (r.ok && d.profile) {
      localStorage.setItem(MY_CODE_KEY, d.profile.code);
      setMyCode(d.profile.code);
    }
  }, [settings.displayName]);

  const loadBoard = useCallback(async () => {
    try {
      const r = await fetch("/api/social/profile");
      const d = await r.json();
      setBoard(d.leaderboard || []);
      setLoadError(null);
    } catch {
      setLoadError("Could not load public ladder.");
      setBoard([]);
    }
  }, []);

  const loadFriends = useCallback(async () => {
    const codes: string[] = JSON.parse(localStorage.getItem(FRIENDS_KEY) || "[]");
    if (!codes.length) {
      setFriends([]);
      return;
    }
    try {
      const r = await fetch(`/api/social/profile?codes=${codes.join(",")}`);
      const d = await r.json();
      setFriends(d.profiles || []);
    } catch {
      setFriends([]);
    }
  }, []);

  useEffect(() => {
    setMyCode(localStorage.getItem(MY_CODE_KEY) || "");
    setLoading(true);
    void publishMe()
      .then(() => Promise.all([loadBoard(), loadFriends()]))
      .finally(() => setLoading(false));
  }, [publishMe, loadBoard, loadFriends]);

  const addFriend = async () => {
    const c = addCode.trim().toUpperCase();
    if (!c) return;
    const codes: string[] = JSON.parse(localStorage.getItem(FRIENDS_KEY) || "[]");
    if (!codes.includes(c)) {
      codes.push(c);
      localStorage.setItem(FRIENDS_KEY, JSON.stringify(codes));
    }
    setAddCode("");
    setMsg(`Added ${c}`);
    await loadFriends();
    setTab("friends");
  };

  const copyCode = () => {
    void navigator.clipboard.writeText(myCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const rows = tab === "global" ? board : friends;

  return (
    <div className="fade-up space-y-6 max-w-3xl">
      <div>
        <div className="section-title">Community</div>
        <h1 className="text-2xl sm:text-3xl font-semibold mt-1 flex items-center gap-2">
          <Medal className="text-amber-400" size={28} />
          Leaderboards & friends
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Publish your rating, share your friend code, and climb a public board. Social comparison
          fuels return visits.
        </p>
      </div>

      <div className="panel p-4 space-y-3">
        <div className="section-title">Your friend code</div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-2xl tracking-wider text-amber-300">
            {myCode || "······"}
          </span>
          <button type="button" className="btn btn-secondary !py-1.5 !text-xs" onClick={copyCode}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            Copy
          </button>
          <button
            type="button"
            className="btn btn-ghost !py-1.5 !text-xs"
            onClick={() => void publishMe().then(loadBoard)}
          >
            Refresh stats
          </button>
        </div>
        <div className="flex gap-2">
          <input
            className="input font-mono uppercase"
            placeholder="Add friend code"
            value={addCode}
            onChange={(e) => setAddCode(e.target.value.toUpperCase())}
          />
          <button type="button" className="btn btn-primary shrink-0" onClick={addFriend}>
            <UserPlus size={16} />
            Add
          </button>
        </div>
        {msg && <p className="text-xs text-emerald-300">{msg}</p>}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          className={cn("chip", tab === "global" && "chip-active")}
          onClick={() => setTab("global")}
        >
          Global
        </button>
        <button
          type="button"
          className={cn("chip", tab === "friends" && "chip-active")}
          onClick={() => setTab("friends")}
        >
          Friends ({friends.length})
        </button>
      </div>

      <div className="panel overflow-hidden">
        <div className="px-4 py-3 border-b border-white/5 section-title">
          {tab === "global" ? "Public ladder" : "Friends ladder"}
        </div>
        {loading && (
          <p className="p-4 text-sm text-[var(--text-dim)]">Loading ladder…</p>
        )}
        {!loading && rows.length === 0 && (
          <div className="p-4 space-y-2 text-sm text-[var(--text-dim)]">
            <p>
              {tab === "friends"
                ? "Add friend codes to see them here."
                : loadError ||
                  "No public profiles yet — click Refresh stats to publish yours, or be the first on the board."}
            </p>
            {tab === "global" && (
              <button
                type="button"
                className="btn btn-secondary !text-xs !py-1.5"
                onClick={() => {
                  setLoading(true);
                  void publishMe()
                    .then(loadBoard)
                    .finally(() => setLoading(false));
                }}
              >
                Publish my profile
              </button>
            )}
          </div>
        )}
        <div className="divide-y divide-white/5">
          {rows.map((r, i) => (
            <div
              key={r.code}
              className={cn(
                "flex items-center gap-3 px-4 py-3",
                r.code === myCode && "bg-emerald-500/10",
              )}
            >
              <span className="w-8 font-mono text-sm text-[var(--text-dim)]">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">
                  {r.name}
                  {r.code === myCode && (
                    <span className="ml-2 text-[10px] uppercase text-emerald-300">you</span>
                  )}
                </div>
                <div className="text-[11px] text-[var(--text-dim)]">
                  {r.code} · streak {r.streak} · {r.games}g · {r.xp} XP
                </div>
              </div>
              <div className="font-mono font-semibold text-amber-300">{r.rating}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/play/live" className="btn btn-primary">
          Live matchmaking
        </Link>
        <Link href="/play/live" className="btn btn-secondary">
          Create challenge link
        </Link>
        <Link href="/profile" className="btn btn-ghost">
          Your profile
        </Link>
      </div>
    </div>
  );
}
