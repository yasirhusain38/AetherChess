import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Report a player",
  description: "Report spam, harassment, or fair-play concerns. Internal review only.",
  path: "/moderation",
  noIndex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
