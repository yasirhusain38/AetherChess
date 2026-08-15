import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Settings",
  description: "Board theme, sound, display name, vault export, and preferences for Aether Chess.",
  path: "/settings",
  noIndex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
