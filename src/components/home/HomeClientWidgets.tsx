"use client";

import dynamic from "next/dynamic";

const GameImportHub = dynamic(
  () =>
    import("@/components/analyze/GameImportHub").then((m) => m.GameImportHub),
  {
    ssr: false,
    loading: () => (
      <div className="panel p-6 space-y-3 animate-pulse">
        <div className="h-4 w-40 rounded bg-white/10" />
        <div className="h-10 w-full rounded-xl bg-white/5" />
        <div className="h-10 w-full rounded-xl bg-white/5" />
        <div className="h-10 w-32 rounded-xl bg-emerald-500/20" />
      </div>
    ),
  },
);

const EmailCapture = dynamic(
  () => import("@/components/growth/EmailCapture").then((m) => m.EmailCapture),
  {
    ssr: false,
    loading: () => (
      <div className="panel h-28 animate-pulse bg-white/[0.03]" />
    ),
  },
);

export function HomeImportHub() {
  return <GameImportHub />;
}

export function HomeEmailCapture() {
  return <EmailCapture />;
}

const AetherLoop = dynamic(
  () => import("@/components/home/AetherLoop").then((m) => m.AetherLoop),
  { ssr: false },
);

export function HomeLoop() {
  return <AetherLoop />;
}
