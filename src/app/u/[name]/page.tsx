import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMeta, personJsonLd } from "@/lib/seo";
import { getPublicProfile, listPublicGamesFor } from "@/lib/social/publicArchive";
import { CommentThread } from "@/components/community/CommentThread";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Props) {
  const { name } = await params;
  const p = await getPublicProfile(name);
  if (!p)
    return pageMeta({
      title: "Player not found",
      description: "This public chess profile is missing or unpublished.",
      path: `/u/${name}`,
      noIndex: true,
    });
  return pageMeta({
    title: `${p.name} — Chess Profile`,
    description: `Public Aether profile for ${p.name}: ratings, ${p.games} published games, free to browse.`,
    path: `/u/${p.slug}`,
    keywords: [`${p.name} chess`, "aether chess profile"],
  });
}

export default async function PublicProfilePage({ params }: Props) {
  const { name } = await params;
  const profile = await getPublicProfile(name);
  if (!profile) notFound();
  const games = await listPublicGamesFor(profile.slug);
  const ld = personJsonLd({
    name: profile.name,
    path: `/u/${profile.slug}`,
    description: `Aether chess player · ${profile.games} published games`,
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
      <div>
        <div className="section-title">Public profile</div>
        <h1 className="text-3xl font-semibold mt-1">{profile.name}</h1>
        {profile.bio && <p className="text-sm text-[var(--text-muted)] mt-2">{profile.bio}</p>}
        <p className="text-xs text-[var(--text-dim)] mt-1">
          Updated {new Date(profile.updatedAt).toLocaleDateString()}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {Object.entries(profile.ratings).map(([k, v]) => (
          <div key={k} className="panel p-3 text-center">
            <div className="text-[10px] uppercase text-[var(--text-dim)]">{k}</div>
            <div className="font-mono text-xl text-emerald-300">{v}</div>
          </div>
        ))}
      </div>

      <div className="panel p-4 space-y-2">
        <div className="section-title">Published games</div>
        {games.length === 0 && (
          <p className="text-sm text-[var(--text-dim)]">No public games yet.</p>
        )}
        <ul className="space-y-2">
          {games.map((g) => (
            <li key={g.id}>
              <Link href={`/g/${g.id}`} className="flex justify-between gap-2 text-sm hover:text-amber-300">
                <span>
                  {g.white} vs {g.black}
                </span>
                <span className="font-mono text-[var(--text-dim)]">{g.result}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex gap-2">
        <Link href={`/scout?q=${encodeURIComponent(profile.name)}`} className="btn btn-primary !text-sm">
          Scout this name
        </Link>
        <Link href="/play" className="btn btn-secondary !text-sm">
          Play
        </Link>
      </div>

      <CommentThread thread={`profile:${profile.slug}`} />
    </div>
  );
}
