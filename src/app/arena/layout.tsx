import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Live Chess Arenas",
  description:
    "Join free timed arenas, report results, and climb standings. Pair with live multiplayer or bot games.",
  path: "/arena",
  keywords: ["chess arena", "chess tournament online free", "arena chess"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
