import Link from "next/link";
import { Newspaper, Rss } from "lucide-react";
import { allPosts } from "@/lib/blog/posts";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chess News & Improvement Desk",
  description:
    "Aether chess desk: improvement guides, opening theory, and a curated feed of how the chess world is moving — free to read.",
  path: "/news",
  keywords: ["chess news", "chess blog", "tournament chess 2026"],
});

const WIRE = [
  {
    title: "Why free unlimited review is the 2026 default",
    source: "Aether desk",
    href: "/blog/chessigma-style-free-game-review",
    blurb: "Players will not go back to daily analysis walls after they taste unlimited grades.",
  },
  {
    title: "Club-level prep is now a 15-minute loop",
    source: "Aether desk",
    href: "/blog/how-to-scout-chess-opponents-online",
    blurb: "Scout → Twin → two ideas. That’s the new between-round ritual.",
  },
  {
    title: "Openings to actually study this month",
    source: "Aether desk",
    href: "/blog/italian-game-opening-guide",
    blurb: "Italian, Sicilian, Ruy, London — live explorer attached, no course unlock.",
  },
];

export default function NewsPage() {
  const posts = allPosts().slice(0, 8);
  return (
    <div className="max-w-3xl mx-auto space-y-8 page-enter">
      <header>
        <div className="section-title">Desk</div>
        <h1 className="text-3xl font-semibold mt-1 flex items-center gap-2">
          <Newspaper className="text-amber-400" />
          Chess news
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-2">
          Improvement writing first. World-event recaps second.{" "}
          <Link href="/rss.xml" className="text-amber-400 hover:underline inline-flex items-center gap-1">
            <Rss size={12} /> RSS
          </Link>
          {" · "}
          <Link href="/calendar" className="text-amber-400 hover:underline">
            Calendar
          </Link>
          {" · "}
          <Link href="/journey" className="text-amber-400 hover:underline">
            Journey
          </Link>
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">This week on the desk</h2>
        {WIRE.map((w) => (
          <Link key={w.href} href={w.href} className="panel panel-hover p-4 block space-y-1">
            <div className="text-[10px] uppercase text-[var(--text-dim)]">{w.source}</div>
            <div className="font-semibold">{w.title}</div>
            <p className="text-sm text-[var(--text-muted)]">{w.blurb}</p>
          </Link>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">From the blog</h2>
        {posts.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="flex justify-between gap-3 text-sm hover:text-amber-300">
            <span>{p.title}</span>
            <span className="text-[var(--text-dim)] shrink-0">{p.date}</span>
          </Link>
        ))}
        <Link href="/blog" className="text-xs text-amber-400 hover:underline">
          All articles →
        </Link>
      </section>
    </div>
  );
}
