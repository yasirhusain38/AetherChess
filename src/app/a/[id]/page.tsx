import Link from "next/link";
import { getSharedAnalysis } from "@/lib/storage/shares";
import type { Metadata } from "next";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const a = await getSharedAnalysis(id);
  if (!a) return { title: "Analysis not found | Aether" };
  return {
    title: `${a.white} vs ${a.black} | Aether`,
    description: `Shared game analysis · ${a.result}`,
  };
}

export default async function SharedAnalysisPage({ params }: Props) {
  const { id } = await params;
  const game = await getSharedAnalysis(id);

  if (!game) {
    return (
      <div className="panel p-8 text-center max-w-md mx-auto space-y-3">
        <h1 className="text-xl font-semibold">Link expired or missing</h1>
        <Link href="/review" className="btn btn-primary">
          Analyze a game
        </Link>
      </div>
    );
  }

  // Redirect-style CTA: open review with pgn via client storage would need client —
  // pass pgn in query is too long; offer review with encoded short path
  return (
    <div className="max-w-lg mx-auto space-y-6 page-enter py-8">
      <div className="panel p-6 space-y-4 text-center">
        <div className="section-title">Shared analysis</div>
        <h1 className="text-2xl font-semibold">
          {game.white} vs {game.black}
        </h1>
        <p className="font-mono text-amber-300 text-lg">{game.result}</p>
        <p className="text-xs text-[var(--text-dim)]">Shared by {game.author}</p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <Link
            href={`/review?game=shared&pgn=${encodeURIComponent(game.pgn.slice(0, 1800))}`}
            className="btn btn-primary"
          >
            Open full Game Review
          </Link>
          <Link href="/play" className="btn btn-secondary">
            Play free
          </Link>
        </div>
      </div>
    </div>
  );
}
