import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Broadcast a Chess PGN",
  description: "Paste a tournament PGN and step the board. Share the PGN; live rooms stay on Spectate.",
  path: "/broadcast",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
