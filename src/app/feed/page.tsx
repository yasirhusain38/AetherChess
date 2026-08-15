"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { useSettings } from "@/lib/hooks/useSettings";
import { t } from "@/lib/i18n/messages";
import { CommentThread } from "@/components/community/CommentThread";

type Post = {
  id: string;
  kind: string;
  name: string;
  body: string;
  pgn?: string;
  likes: number;
  createdAt: number;
};

export default function FeedPage() {
  const { settings } = useSettings();
  const [posts, setPosts] = useState<Post[]>([]);
  const [body, setBody] = useState("");
  const [kind, setKind] = useState("note");
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    const r = await fetch("/api/social/feed");
    const d = await r.json();
    setPosts(d.posts || []);
  };

  useEffect(() => {
    void load();
  }, []);

  const post = async () => {
    setErr(null);
    const r = await fetch("/api/social/feed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, body, name: settings.displayName || "Player" }),
    });
    const d = await r.json();
    if (!r.ok) {
      setErr(d.error || "Failed");
      return;
    }
    setBody("");
    await load();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 page-enter">
      <header>
        <div className="section-title">Community</div>
        <h1 className="text-3xl font-semibold mt-1">{t(settings.locale || "en", "feed.title")}</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2">
          Real posts stored on this server instance. Not a global Twitter clone — likes are
          increment-only, no fake reach.
        </p>
      </header>

      <div className="panel p-4 space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {["note", "game", "position", "achievement"].map((k) => (
            <button
              key={k}
              type="button"
              className={`chip !text-xs ${kind === k ? "chip-active" : ""}`}
              onClick={() => setKind(k)}
            >
              {k}
            </button>
          ))}
        </div>
        <textarea
          className="input min-h-[80px]"
          placeholder="Share a position idea, a result, or a lesson."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={800}
        />
        {err && <p className="text-xs text-rose-300">{err}</p>}
        <button type="button" className="btn btn-primary !text-sm" onClick={() => void post()}>
          Post
        </button>
      </div>

      <ul className="space-y-3">
        {posts.map((p) => (
          <li key={p.id} className="panel p-4 space-y-2">
            <div className="text-[10px] uppercase text-[var(--text-dim)]">
              {p.kind} · {p.name} · {new Date(p.createdAt).toLocaleString()}
            </div>
            <p className="text-sm whitespace-pre-wrap">{p.body}</p>
            {p.pgn && (
              <Link
                href={`/review?pgn=${encodeURIComponent(p.pgn.slice(0, 1200))}`}
                className="text-xs text-amber-400 hover:underline"
              >
                Open PGN
              </Link>
            )}
            <button
              type="button"
              className="text-xs text-emerald-300"
              onClick={async () => {
                await fetch("/api/social/feed", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "like", id: p.id }),
                });
                await load();
              }}
            >
              ♥ {p.likes}
            </button>
            <CommentThread thread={`feed:${p.id}`} />
          </li>
        ))}
      </ul>
      <p className="text-xs text-[var(--text-dim)] flex items-center gap-1">
        <MessageSquare size={12} /> Comments use the same moderated-length API as the blog.
      </p>
    </div>
  );
}
