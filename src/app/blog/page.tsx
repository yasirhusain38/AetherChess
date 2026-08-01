import Link from "next/link";
import { BookOpen } from "lucide-react";
import { allPosts } from "@/lib/blog/posts";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chess Improvement Blog | Aether",
  description:
    "Free chess guides: opponent scouting, streaks, Twin Bot training, platform comparisons, and game review checklists.",
  path: "/blog",
  keywords: ["chess blog", "chess improvement", "chess preparation guides"],
});

export default function BlogIndexPage() {
  const posts = allPosts();
  return (
    <div className="space-y-8 page-enter max-w-3xl">
      <div>
        <div className="section-title">Content</div>
        <h1 className="text-3xl font-semibold mt-1 flex items-center gap-2">
          <BookOpen className="text-amber-400" />
          Chess improvement blog
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-2">
          SEO-friendly guides that teach real habits — and pull players into Scout, Analyze, and
          Play.
        </p>
      </div>
      <div className="space-y-4">
        {posts.map((p) => (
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
