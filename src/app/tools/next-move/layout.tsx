import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Next Move Calculator",
  description: "Paste a FEN and get a free Stockfish-style best move suggestion instantly.",
  path: "/tools/next-move",
  keywords: ["chess next move", "best move calculator free"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
