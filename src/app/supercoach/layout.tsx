import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "AI Supercoach — Personalized Chess Plan",
  description:
    "A free AI chess coach that builds training modules from your real games, leaks, and goals. No premium wall.",
  path: "/supercoach",
  keywords: ["AI chess coach", "personalized chess training", "chess improvement plan"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
