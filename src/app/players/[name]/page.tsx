import Link from "next/link";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Props) {
  const { name } = await params;
  const clean = decodeURIComponent(name).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
  return pageMeta({
    title: `${clean} — Chess Scout Profile`,
    description: `Prepare for ${clean}: public-game Scout, Twin Bot practice, and free review. No invented biography.`,
    path: `/players/${encodeURIComponent(clean)}`,
    keywords: [`${clean} chess`, "opponent scout", "chess preparation"],
  });
}

export default async function PlayerSeoPage({ params }: Props) {
  const { name } = await params;
  const clean = decodeURIComponent(name).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32) || "player";
  return (
    <div className="max-w-xl mx-auto space-y-5 page-enter">
      <h1 className="text-3xl font-semibold">{clean}</h1>
      <p className="text-sm text-[var(--text-muted)] leading-relaxed">
        Aether does not invent player bios. If this is a Chess.com or Lichess handle, run Scout on
        their public games. If it is you, publish a profile from Settings.
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href={`/scout?q=${encodeURIComponent(clean)}`} className="btn btn-primary">
          Scout {clean}
        </Link>
        <Link href={`/u/${encodeURIComponent(clean.toLowerCase())}`} className="btn btn-secondary">
          Public Aether page
        </Link>
      </div>
    </div>
  );
}
