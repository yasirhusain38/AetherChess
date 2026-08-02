import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Watch Featured Chess Games",
  description:
    "Watch a featured bot-vs-bot board with party chat demo. Real live games live under Spectate.",
  path: "/watch",
  keywords: ["watch chess", "chess watch party", "spectate chess"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
