import Link from "next/link";
import { getSharedStudy } from "@/lib/storage/shares";
import { SharedStudyClient } from "./SharedStudyClient";
import type { Metadata } from "next";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const s = await getSharedStudy(id);
  if (!s) return { title: "Study not found | Aether" };
  return {
    title: `${s.title} | Aether Study`,
    description: s.description || `Shared chess study by ${s.author}`,
  };
}

export default async function SharedStudyPage({ params }: Props) {
  const { id } = await params;
  const study = await getSharedStudy(id);
  if (!study) {
    return (
      <div className="panel p-8 text-center max-w-md mx-auto space-y-3">
        <h1 className="text-xl font-semibold">Study not found</h1>
        <Link href="/studies" className="btn btn-primary">
          Your studies
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 page-enter max-w-4xl mx-auto">
      <div>
        <div className="section-title">Shared study</div>
        <h1 className="text-2xl font-semibold mt-1">{study.title}</h1>
        <p className="text-sm text-[var(--text-muted)]">
          by {study.author}
          {study.description ? ` · ${study.description}` : ""}
        </p>
      </div>
      <SharedStudyClient pgn={study.pgn} notes={study.notes} />
      <div className="flex gap-2">
        <Link href="/review" className="btn btn-primary !text-sm">
          Open in Game Review
        </Link>
        <Link href="/studies" className="btn btn-secondary !text-sm">
          Create your own
        </Link>
      </div>
    </div>
  );
}
