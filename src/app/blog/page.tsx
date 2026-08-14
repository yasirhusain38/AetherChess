import Link from "next/link";
import { BookOpen, Rss } from "lucide-react";
import { allPosts } from "@/lib/blog/posts";
import { pageMeta } from "@/lib/seo";
import { BlogIndex } from "@/components/blog/BlogIndex";

export const metadata = pageMeta({
  title: "Chess Improvement Blog",
  description:
    "Free chess guides: opening explorer walkthroughs, opponent scouting, Twin Bot training, Aimchess/Chessable alternatives, and game review checklists.",
  path: "/blog",
  keywords: [
    "chess blog",
    "chess improvement",
    "chess opening guides",
    "chessable alternative",
    "aimchess alternative",
  ],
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
          Opening guides with a live explorer, rating milestones, and honest platform
          comparisons — then jump into Scout, Review, or Play.
        </p>
        <div className="flex flex-wrap gap-3 mt-2 text-xs">
          <Link href="/compare" className="text-amber-400 hover:underline">
            Aether vs Chess.com vs Lichess →
          </Link>
          <Link href="/rss.xml" className="text-[var(--text-dim)] hover:text-white inline-flex items-center gap-1">
            <Rss size={12} /> RSS
          </Link>
        </div>
      </div>
      <BlogIndex posts={posts} />
    </div>
  );
}
