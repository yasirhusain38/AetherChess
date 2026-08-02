import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chess Opening Trainer",
  description:
    "Drill opening repertoires move-by-move for free. Build muscle memory for your favorite lines.",
  path: "/openings",
  keywords: ["chess opening trainer", "chess repertoire drill", "opening practice free"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
