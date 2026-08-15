import Link from "next/link";
import { Medal, MessageSquare, Users } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { CommunityIdentity } from "@/components/community/CommunityIdentity";

export const metadata = pageMeta({
  title: "Community — Clubs, Friends Ladder, Profiles",
  description:
    "Aether community: friends ladder, public profiles, clubs (local preview), and discussion on games and guides. No fake member counts.",
  path: "/community",
  keywords: ["chess clubs", "chess friends ladder", "chess community"],
});

const LINKS = [
  {
    href: "/leaderboard",
    title: "Friends ladder",
    body: "Publish your Glicko and add friend codes. The global board only lists people who opted in — no ghost GMs.",
    icon: Medal,
  },
  {
    href: "/profile",
    title: "Your profile",
    body: "Local stats, rating history, and a public /u page you can publish.",
    icon: Users,
  },
  {
    href: "/feed",
    title: "Feed",
    body: "Post notes, games, positions. Real instance posts — no fake likes from ghosts.",
    icon: MessageSquare,
  },
  {
    href: "/messages",
    title: "Messages",
    body: "Direct notes between display names. Block locally. Not E2E.",
    icon: MessageSquare,
  },
  {
    href: "/clubs",
    title: "Clubs",
    body: "Create public clubs on this instance (file store). Private = invite-only later.",
    icon: Users,
  },
  {
    href: "/blog",
    title: "Discussion",
    body: "Comments on guides and published games. Useful notes, not a social feed simulator.",
    icon: MessageSquare,
  },
];

export default function CommunityHubPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      <header>
        <div className="section-title">Community</div>
        <h1 className="text-3xl font-semibold mt-1">People, not fake crowds</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
          Clubs and live chat rooms are not a finished social network. What works today: friend
          codes, public profiles, and comments. Everything else is labeled preview.
        </p>
      </header>
      <CommunityIdentity />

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
