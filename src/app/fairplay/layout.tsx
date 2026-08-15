import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Fair play review",
  description: "Internal fair-play case review. Not a public accusation board.",
  path: "/fairplay",
  noIndex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
