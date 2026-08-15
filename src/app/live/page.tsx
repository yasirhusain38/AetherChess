import Link from "next/link";
import { Eye, Swords, Trophy, Wifi } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { LiveRoomsPeek } from "@/components/live/LiveRoomsPeek";

export const metadata = pageMeta({
  title: "Live Chess — Spectate, Arenas, Tournaments",
  description:
    "Watch live Aether rooms, join arenas, or run the bot gauntlet. Honest about what is real-time vs self-reported.",
  path: "/live",
  keywords: ["watch live chess", "chess arena", "chess tournament"],
});

const LINKS = [
  {
    href: "/play/live",
    title: "Play live",
    body: "Rooms, matchmaking queue, seek graph. HTTP polling — not a WebSocket cluster yet.",
    icon: Wifi,
  },
  {
    href: "/watch/live",
    title: "Spectate rooms",
    body: "Join public games as a spectator. Real rooms only.",
    icon: Eye,
  },
  {
    href: "/arena",
    title: "Arenas",
    body: "Join a timed arena and self-report results. Pairing boards are not automatic yet.",
    icon: Trophy,
  },
  {
    href: "/tournaments",
    title: "Gauntlet",
    body: "Five-round bot tournament with local ratings. Not a FIDE Swiss.",
    icon: Swords,
  },
  {
    href: "/broadcast",
    title: "Broadcast PGN",
    body: "Paste a round PGN and step the board for an audience.",
    icon: Eye,
  },
  {
    href: "/calendar",
    title: "Calendar",
    body: "FIDE-cycle references + Aether events. Official pairings stay on FIDE.",
    icon: Trophy,
  },
];

export default function LiveHubPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      <header>
        <div className="section-title">Live</div>
        <h1 className="text-3xl font-semibold mt-1">Boards that are actually moving</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
          We do not simulate a packed broadcast studio. Spectate real rooms, play live, or join an
          arena that records your own results.
        </p>
      </header>
      <LiveRoomsPeek />

      <div className="grid sm:grid-cols-2 gap-3">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="panel panel-hover p-5 space-y-2 block">
            <l.icon size={18} className="text-emerald-400" />
            <div className="font-semibold">{l.title}</div>
            <p className="text-sm text-[var(--text-muted)]">{l.body}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
