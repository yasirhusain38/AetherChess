import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Donate",
  description: "Support free Aether Chess — review, Scout, and training stay uncapped.",
  path: "/donate",
});

export default function DonateLayout({ children }: { children: React.ReactNode }) {
  return children;
}
