import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chess DNA — Your Strengths, Weaknesses & Today’s Plan",
  description:
    "Aether Chess DNA answers how strong you are, what you leak, which openings work, and what to train today — from your real games. Free.",
  path: "/intelligence",
  keywords: [
    "chess dna",
    "chess weakness detector",
    "personal chess coach free",
    "what should I train in chess",
  ],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
