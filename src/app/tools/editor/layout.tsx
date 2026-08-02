import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chess Board Editor",
  description: "Set up any chess position, copy FEN, and jump into free analysis.",
  path: "/tools/editor",
  keywords: ["chess board editor", "fen editor free"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
