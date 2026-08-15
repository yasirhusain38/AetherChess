import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chess Screenshot to FEN — Image to Board",
  description:
    "Upload a chess screenshot or diagram, correct the pieces, get a FEN and open Game Review. Free, on-device.",
  path: "/tools/image",
  keywords: ["chess screenshot to fen", "image to chessboard", "chess ocr"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
