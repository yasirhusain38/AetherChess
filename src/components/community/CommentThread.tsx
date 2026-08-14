"use client";

import { useEffect, useState } from "react";
import { MessageSquare } from "lucide-react";

type Row = { id: string; name: string; body: string; createdAt: number };

export function CommentThread({ thread }: { thread: string }) {
  const [comments, setComments] = useState<Row[]>([]);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    const r = await fetch(`/api/comments?thread=${encodeURIComponent(thread)}`);
    const d = await r.json();
    setComments(d.comments || []);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thread]);

  const submit = async () => {
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ thread, name, body }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Failed");
      setBody("");
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel p-5 space-y-3">
      <div className="section-title flex items-center gap-1.5">
        <MessageSquare size={12} /> Discussion ({comments.length})
      </div>
      {comments.length === 0 && (
        <p className="text-xs text-[var(--text-dim)]">Be the first to leave a note.</p>
      )}
      <ul className="space-y-3">
        {comments.map((c) => (
          <li key={c.id} className="border-b border-white/5 pb-2">
            <div className="text-xs font-semibold text-white">{c.name}</div>
            <p className="text-sm text-[var(--text-muted)] mt-0.5 whitespace-pre-wrap">{c.body}</p>
          </li>
        ))}
      </ul>
      <div className="grid sm:grid-cols-[140px_1fr] gap-2">
        <div>
          <label htmlFor={`c-name-${thread}`} className="sr-only">
            Name
          </label>
          <input
            id={`c-name-${thread}`}
            className="input !py-2"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={24}
            autoComplete="nickname"
          />
        </div>
        <div>
          <label htmlFor={`c-body-${thread}`} className="sr-only">
            Comment
          </label>
          <textarea
            id={`c-body-${thread}`}
            className="input min-h-[72px]"
            placeholder="Keep it useful — a tip, a question, a line you play."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={800}
          />
        </div>
      </div>
      {err && <p className="text-xs text-rose-300">{err}</p>}
      <button type="button" className="btn btn-secondary !text-sm" disabled={busy} onClick={() => void submit()}>
        Post comment
      </button>
    </div>
  );
}
