import Link from "next/link";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Video to Chess — Honest Limits",
  description:
    "Aether does not silently transcribe YouTube games. Grab a frame and use Image → Board, or paste a PGN from the event.",
  path: "/tools/video",
  keywords: ["chess video to pgn", "youtube chess board"],
});

export default function VideoToolPage() {
  return (
    <div className="max-w-xl mx-auto space-y-4 page-enter">
      <h1 className="text-3xl font-semibold">Video → chess</h1>
      <p className="text-sm text-[var(--text-muted)] leading-relaxed">
        Automatic board tracking from arbitrary video is a research product. We will not pretend a
        URL paste reconstructs a full game. Today: pause the video, screenshot the board, run
        Image → Board, or paste an official PGN.
      </p>
      <div className="flex gap-2">
        <Link href="/tools/image" className="btn btn-primary">
          Image → board
        </Link>
        <Link href="/broadcast" className="btn btn-secondary">
          Paste event PGN
        </Link>
      </div>
    </div>
  );
}
