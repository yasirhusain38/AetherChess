import { PiecePreloadLinks } from "@/components/chess/preloadPieces";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Live Multiplayer Chess Rooms",
  description:
    "Create a free real-time chess room, share a code, and play friends with live clocks. No install — works in the browser.",
  path: "/play/live",
  keywords: [
    "live multiplayer chess",
    "play chess with friends online",
    "free online chess room",
  ],
});

export default function LiveLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PiecePreloadLinks />
      {children}
    </>
  );
}
