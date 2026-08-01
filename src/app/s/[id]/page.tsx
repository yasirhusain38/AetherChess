import Link from "next/link";
import type { Metadata } from "next";
import { getCard } from "@/lib/scout/cardStore";
import { ShareActions } from "@/components/scout/ShareActions";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const card = await getCard(id);
  if (!card) {
    return { title: "Scout card not found | Aether" };
  }
  return {
    title: `${card.username} — Oracle ${card.oracleScore} | Aether Scout`,
    description: card.shareText,
    openGraph: {
      title: `Aether Scout: ${card.username}`,
      description: card.shareText,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `Aether Scout: ${card.username}`,
      description: card.shareText,
    },
  };
}

export default async function ScoutSharePage({ params }: Props) {
  const { id } = await params;
  const card = await getCard(id);

  if (!card) {
    return (
      <div className="panel p-8 text-center space-y-3 max-w-lg mx-auto mt-12">
        <h1 className="text-xl font-semibold">Card expired or missing</h1>
        <Link href="/scout" className="btn btn-primary">
          Create a new Scout
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6 page-enter py-6">
      <div className="panel p-6 space-y-4 glow-ring border-emerald-500/20">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="section-title">Aether Scout Card</div>
            <h1 className="text-3xl font-semibold mt-1">{card.username}</h1>
            <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
              {card.headline}
            </p>
          </div>
          <span className="brand-mark h-12 w-12 rounded-2xl grid place-items-center text-lg shrink-0">
            Æ
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            ["Oracle", card.oracleScore],
            ["Prep", card.prepScore],
            ["Stalker+", card.stalkerScore],
          ].map(([k, v]) => (
            <div key={String(k)} className="glass rounded-2xl p-3 text-center">
              <div className="text-[10px] uppercase text-[var(--text-dim)]">{k}</div>
              <div className="text-2xl font-mono font-semibold text-amber-400">{v}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="glass rounded-xl p-3">
            <div className="text-[10px] text-[var(--text-dim)] uppercase">Win rate</div>
            <div className="font-mono text-xl">{card.winRate}%</div>
          </div>
          <div className="glass rounded-xl p-3">
            <div className="text-[10px] text-[var(--text-dim)] uppercase">Games</div>
            <div className="font-mono text-xl">{card.gamesAnalyzed}</div>
          </div>
        </div>

        {card.openings.length > 0 && (
          <div>
            <div className="section-title mb-2">Top openings</div>
            <ul className="space-y-1.5 text-sm">
              {card.openings.map((o, i) => (
                <li
                  key={i}
                  className="flex justify-between gap-2 border-b border-white/5 pb-1.5"
                >
                  <span className="truncate text-[var(--text-muted)]">
                    {o.name}{" "}
                    <span className="text-[var(--text-dim)] capitalize">({o.as})</span>
                  </span>
                  <span className="font-mono shrink-0">
                    {o.score}% · {o.games}g
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {card.tips[0] && (
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-sm text-[var(--text-muted)]">
            <strong className="text-amber-300">Prep tip:</strong> {card.tips[0]}
          </div>
        )}

        <ShareActions
          path={`/s/${card.id}`}
          text={card.shareText}
          username={card.username}
        />
      </div>

      <div className="flex flex-wrap gap-2 justify-center">
        <Link href={`/scout`} className="btn btn-primary">
          Scout someone else
        </Link>
        <Link href="/play" className="btn btn-secondary">
          Play free
        </Link>
        <Link href="/signup" className="btn btn-ghost">
          Create account
        </Link>
      </div>
    </div>
  );
}
