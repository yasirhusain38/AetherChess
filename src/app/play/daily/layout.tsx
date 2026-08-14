import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Daily Correspondence Chess Inbox",
  description:
    "Play multi-day correspondence chess — several games at once, 1-day or 3-day clocks, free forever.",
  path: "/play/daily",
  keywords: ["correspondence chess", "daily chess online free", "play chess by mail"],
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
