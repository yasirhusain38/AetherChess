import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allPosts, getPost, relatedPosts } from "@/lib/blog/posts";
import { articleJsonLd, breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import { BlogBody } from "@/components/blog/BlogBody";
import { CommentThread } from "@/components/community/CommentThread";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return allPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return pageMeta({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    keywords: post.keywords,
  });
}

function renderBody(body: string) {
  const lines = body.trim().split("\n");
  const nodes: ReactNode[] = [];
  let buf: string[] = [];
  const flushP = () => {
    const t = buf.join(" ").trim();
    if (t) nodes.push(
      <p key={nodes.length} className="text-[var(--text-muted)] leading-relaxed mb-4">
        {t}
      </p>,
    );
    buf = [];
  };
  for (const line of lines) {
    if (line.startsWith("## ")) {
      flushP();
      nodes.push(
        <h2 key={nodes.length} className="text-xl font-semibold text-white mt-8 mb-3">
          {line.replace(/^## /, "")}
        </h2>,
      );
    } else if (line.trim() === "{{explorer}}") {
      flushP();
    } else if (line.trim() === "") {
      flushP();
    } else if (line.trim().startsWith("- ")) {
      flushP();
      nodes.push(
        <li key={nodes.length} className="ml-5 list-disc text-[var(--text-muted)] mb-1">
          {line.replace(/^- /, "").replace(/\*\*(.*?)\*\*/g, "$1")}
        </li>,
      );
    } else if (/^\d+\.\s/.test(line.trim())) {
      flushP();
      nodes.push(
        <li key={nodes.length} className="ml-5 list-decimal text-[var(--text-muted)] mb-1">
          {line.replace(/^\d+\.\s/, "").replace(/\*\*(.*?)\*\*/g, "$1")}
        </li>,
      );
    } else {
      buf.push(line.trim());
    }
  }
  flushP();
  return nodes;
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const ld = articleJsonLd({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    date: post.date,
  });
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` },
  ]);
  const related = relatedPosts(post.slug, 3);

  return (
    <article className="max-w-2xl mx-auto page-enter space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }}
      />
      <Link href="/blog" className="text-xs text-amber-400 hover:underline">
        ← All articles
      </Link>
      <header className="space-y-3">
        <div className="text-[11px] text-[var(--text-dim)]">
          {post.date} · {post.readMinutes} min read
        </div>
        <h1 className="text-3xl font-semibold leading-tight">{post.title}</h1>
        <p className="text-[var(--text-muted)]">{post.description}</p>
      </header>
      <BlogBody
        nodes={renderBody(post.body)}
        embedExplorer={post.embedExplorer}
        initialSans={post.explorerSans}
      />
      <CommentThread thread={`blog:${post.slug}`} />
      {related.length > 0 && (
        <aside className="space-y-3">
          <div className="section-title">Keep reading</div>
          <ul className="space-y-2">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/blog/${r.slug}`} className="text-sm text-amber-300 hover:underline">
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
      <div className="panel p-5 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div>
          <div className="font-semibold">Try it on Aether</div>
          <p className="text-xs text-[var(--text-muted)]">Free Scout · Analyze · Play</p>
        </div>
        <div className="flex gap-2">
          <Link href="/scout" className="btn btn-primary !text-sm">
            Scout
          </Link>
          <Link href="/play" className="btn btn-secondary !text-sm">
            Play
          </Link>
        </div>
      </div>
    </article>
  );
}
