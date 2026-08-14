import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Twin Bot Ladder — Practice Cloned Opponents",
  description:
    "Build a roster of Twin Bots cloned from real players, play them anytime, and track a private win/loss ladder. Free on Aether.",
  path: "/scout/twins",
  keywords: ["twin bot chess", "practice against opponent style", "chess clone bot"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
