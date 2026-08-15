"use client";

import { useEffect, useState } from "react";
import { useSettings } from "@/lib/hooks/useSettings";
import { lsGet, lsSet } from "@/lib/storage/scope";

type Row = { id: string; from: string; body: string; createdAt: number };

const BLOCK_KEY = "aether.blocks.v1";

export default function MessagesPage() {
  const { settings } = useSettings();
  const me = settings.displayName || "You";
  const [to, setTo] = useState("");
  const [body, setBody] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<string[]>([]);

  useEffect(() => {
    try {
      setBlocked(JSON.parse(lsGet(BLOCK_KEY) || "[]"));
    } catch {
      /* */
    }
  }, []);

  const load = async () => {
    if (!to.trim()) return;
    const r = await fetch(
      `/api/social/messages?a=${encodeURIComponent(me)}&b=${encodeURIComponent(to.trim())}`,
    );
    const d = await r.json();
    setRows(d.messages || []);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, me]);

  const send = async () => {
    setErr(null);
    if (blocked.includes(to.trim().toLowerCase())) {
      setErr("You blocked this name.");
      return;
    }
    const r = await fetch("/api/social/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from: me, to: to.trim(), body }),
    });
    const d = await r.json();
    if (!r.ok) {
      setErr(d.error || "Failed");
      return;
    }
    setBody("");
    await load();
  };

  const block = () => {
    const n = to.trim().toLowerCase();
    if (!n) return;
    const next = [...new Set([...blocked, n])];
    setBlocked(next);
    lsSet(BLOCK_KEY, JSON.stringify(next));
  };

  return (
    <div className="max-w-xl mx-auto space-y-5 page-enter">
      <header>
        <h1 className="text-3xl font-semibold">Messages</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2">
          Direct notes between display names on this server instance. Not E2E encrypted. Block is
          local. Report = don&apos;t engage + block.
        </p>
      </header>
      <div className="panel p-4 space-y-2">
        <input
          className="input"
          placeholder="Their display name"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
        <textarea
          className="input min-h-[80px]"
          placeholder="Challenge, share a FEN, or a study link…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={800}
        />
        {err && <p className="text-xs text-rose-300">{err}</p>}
        <div className="flex gap-2">
          <button type="button" className="btn btn-primary !text-sm" onClick={() => void send()}>
            Send
          </button>
          <button type="button" className="btn btn-ghost !text-sm" onClick={block}>
            Block
          </button>
        </div>
      </div>
      <ul className="space-y-2">
        {rows.map((m) => (
          <li key={m.id} className="panel p-3 text-sm">
            <div className="text-[10px] text-[var(--text-dim)]">
              {m.from} · {new Date(m.createdAt).toLocaleString()}
            </div>
            <p className="whitespace-pre-wrap">{m.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
