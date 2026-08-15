import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chess Academy — Classes on Aether",
  description: "Create classes and rosters. Students keep free review, puzzles, and DNA.",
  path: "/academy",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
