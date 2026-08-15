import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Aether Chess Feed",
  description: "Post games, positions, and notes. Real posts on this instance — no fake engagement.",
  path: "/feed",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
