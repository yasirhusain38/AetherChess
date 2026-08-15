"use client";

import { useState } from "react";
import Link from "next/link";
import { PhotoBoardImport } from "@/components/analyze/PhotoBoardImport";

export default function ImageToBoardPage() {
  const [pgn, setPgn] = useState<string | null>(null);
  return (
    <div className="max-w-2xl mx-auto space-y-4 page-enter">
      <h1 className="text-3xl font-semibold">Image → board</h1>
      <p className="text-sm text-[var(--text-muted)]">
        Screenshot, photo, or a single diagram. Client template-match — correct pieces before you
        review. Not a cloud CV API.
      </p>
      <PhotoBoardImport onPgn={setPgn} />
      {pgn && (
        <Link href={`/review?pgn=${encodeURIComponent(pgn.slice(0, 1800))}`} className="btn btn-primary">
          Open in Game Review
        </Link>
      )}
    </div>
  );
}
