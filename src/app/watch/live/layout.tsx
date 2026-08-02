import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Watch Live Chess Games | Aether",
  description:
    "Spectate public multiplayer games in real time — live boards, clocks, and viewer counts.",
  path: "/watch/live",
  keywords: ["watch live chess", "chess spectator", "live chess games"],
});

export default function WatchLiveLayout({ children }: { children: React.ReactNode }) {
  return children;
}
