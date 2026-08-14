"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { BlogPost } from "@/lib/blog/posts";

export function BlogIndex({ posts }: { posts: BlogPost[] }) {
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qq = params.get("q");
    const tt = params.get("tag");
    if (qq) setQ(qq);
    if (tt) setTag(tt);
  }, []);
  const tags = useMemo(
    () => [...new Set(posts.flatMap((p) => p.tags))].sort(),
    [posts],
  );

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return posts.filter((p) => {
      if (tag && !p.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return false;
      if (!s) return true;
      return (
        p.title.toLowerCase().includes(s) ||
        p.description.toLowerCase().includes(s) ||
        p.tags.some((t) => t.toLowerCase().includes(s))
      );
    });
  }, [posts, q, tag]);

  return (
    <div className="space-y-4">
      <div className="panel p-3 space-y-2">
        <label className="sr-only" htmlFor="blog-q">
          Search articles
        </label>
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-dim)]"
            aria-hidden
          />
          <input
            id="blog-q"
            className="input !pl-9"
            placeholder="Search openings, scout, review…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            className={`chip !text-xs ${!tag ? "chip-active" : ""}`}
            onClick={() => setTag("")}
          >
            All tags
          </button>
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              className={`chip !text-xs ${tag === t ? "chip-active" : ""}`}
              onClick={() => setTag(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 && (
        <p className="text-sm text-[var(--text-muted)]">No articles match that filter.</p>
      )}

      <div className="space-y-4">
        {filtered.map((p) => (
          <Link
            key={p.slug}
            href={`/blog/${p.slug}`}
            className="panel panel-hover p-5 block space-y-2"
          >
            <div className="flex flex-wrap gap-2 text-[10px] uppercase text-[var(--text-dim)]">
              <span>{p.date}</span>
              <span>·</span>
              <span>{p.readMinutes} min</span>
              {p.tags.map((t) => (
                <span key={t} className="chip !cursor-default !py-0.5">
                  {t}
                </span>
              ))}
            </div>
            <h2 className="text-lg font-semibold text-white">{p.title}</h2>
            <p className="text-sm text-[var(--text-muted)]">{p.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
