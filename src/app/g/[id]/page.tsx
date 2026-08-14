import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMeta } from "@/lib/seo";
import { getPublicGame, getSharedAnalysis } from "@/lib/social/resolveGame";
import { CommentThread } from "@/components/community/CommentThread";
import { PublicGameReplay } from "@/components/social/PublicGameReplay";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

type ArchiveView = {
  white: string;
  black: string;
  result: string;
  pgn: string;
  ownerSlug?: string;
};

function toView(
  game: NonNullable<Awaited<ReturnType<typeof getPublicGame>>> | NonNullable<Awaited<ReturnType<typeof getSharedAnalysis>>>,
): ArchiveView {
  return {
    white: game.white,
    black: game.black,
    result: game.result,
    pgn: game.pgn,
    ownerSlug: "ownerSlug" in game ? game.ownerSlug : undefined,
  };
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const raw = (await getPublicGame(id)) || (await getSharedAnalysis(id));
  if (!raw)
    return pageMeta({
      title: "Game not found",
      description: "This public chess game is missing or unpublished.",
      path: `/g/${id}`,
      noIndex: true,
    });
  const game = toView(raw);
  return pageMeta({
    title: `${game.white} vs ${game.black} — ${game.result}`,
    description: `Public chess game archive: ${game.white} vs ${game.black} (${game.result}). Free review on Aether.`,
    path: `/g/${id}`,
    keywords: ["chess game archive", `${game.white} vs ${game.black}`],
  });
}

export default async function PublicGamePage({ params }: Props) {
  const { id } = await params;
  const raw = (await getPublicGame(id)) || (await getSharedAnalysis(id));
  if (!raw) notFound();
  const game = toView(raw);

  return (
    <div className="max-w-2xl mx-auto space-y-6 page-enter">
      <div>
        <div className="section-title">Game archive</div>
        <h1 className="text-2xl sm:text-3xl font-semibold mt-1">
          {game.white} vs {game.black}
        </h1>
        <p className="font-mono text-amber-300 mt-1">{game.result}</p>
      </div>
      <PublicGameReplay pgn={game.pgn} />
      <pre className="panel p-4 text-xs font-mono text-[var(--text-muted)] overflow-x-auto whitespace-pre-wrap">
        {game.pgn}
      </pre>
      <div className="flex flex-wrap gap-2">
        <Link
          href={`/review?pgn=${encodeURIComponent(game.pgn.slice(0, 1800))}`}
          className="btn btn-primary !text-sm"
        >
          Open in Game Review
        </Link>
        {game.ownerSlug && (
          <Link href={`/u/${game.ownerSlug}`} className="btn btn-secondary !text-sm">
            Player profile
          </Link>
        )}
      </div>
      <CommentThread thread={`game:${id}`} />
    </div>
  );
}
