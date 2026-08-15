import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogBody } from "@/components/blog/BlogBody";
import { articleJsonLd, breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import { OPENING_ENTITIES } from "@/lib/seo/entities";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return OPENING_ENTITIES.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const o = OPENING_ENTITIES.find((x) => x.slug === slug);
  if (!o) return {};
  return pageMeta({
    title: `${o.name} (${o.eco}) — Free Explorer & Plans`,
    description: o.description,
    path: `/openings/${o.slug}`,
    keywords: [o.name.toLowerCase(), `${o.name} eco`, "chess opening explorer"],
  });
}

export default async function OpeningSeoPage({ params }: Props) {
  const { slug } = await params;
  const o = OPENING_ENTITIES.find((x) => x.slug === slug);
  if (!o) notFound();
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Openings", path: "/openings" },
    { name: o.name, path: `/openings/${o.slug}` },
  ]);
  const ld = articleJsonLd({
    title: o.name,
    description: o.description,
    path: `/openings/${o.slug}`,
    date: "2026-01-01",
  });

  return (
    <article className="max-w-3xl mx-auto space-y-6 page-enter">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <Link href="/explore" className="text-xs text-amber-400 hover:underline">
        ← Explorer
      </Link>
      <header>
        <div className="font-mono text-xs text-amber-300">{o.eco}</div>
        <h1 className="text-3xl font-semibold mt-1">{o.name}</h1>
        <p className="text-[var(--text-muted)] mt-2">{o.description}</p>
      </header>
      <BlogBody
        nodes={
          <p className="text-[var(--text-muted)] leading-relaxed mb-4">
            Walk the live database from the starting moves, then drill the same line in Opening
            Trainer or train a Twin of someone who always plays it.
          </p>
        }
        embedExplorer
        initialSans={o.sans}
      />
      <div className="flex flex-wrap gap-2">
        <Link href="/explore" className="btn btn-primary !text-sm">
          Open explorer
        </Link>
        <Link href={`/blog`} className="btn btn-secondary !text-sm">
          Guides
        </Link>
      </div>
    </article>
  );
}
