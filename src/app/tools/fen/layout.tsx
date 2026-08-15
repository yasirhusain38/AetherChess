import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Free FEN Viewer & Editor",
  description: "Paste a chess FEN, preview the board, and open it in analysis or Game Review. Free, no signup.",
  path: "/tools/fen",
  keywords: ["fen chess", "fen viewer", "chess position fen"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
