import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chess Clubs (Preview)",
  description:
    "Preview of Aether chess clubs — join local lists while the community backend ships.",
  path: "/clubs",
  keywords: ["chess clubs", "chess community"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
