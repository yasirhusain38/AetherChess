"use client";

import dynamic from "next/dynamic";
import { SessionProvider } from "@/components/auth/SessionProvider";
import { IdentityBinder } from "@/components/providers/IdentityBinder";
import { ThemeSync } from "@/components/providers/ThemeSync";

/** Deferred chrome — not needed for first contentful paint */
const RegisterSW = dynamic(
  () => import("@/components/pwa/RegisterSW").then((m) => m.RegisterSW),
  { ssr: false },
);
const InstallBanner = dynamic(
  () => import("@/components/pwa/InstallBanner").then((m) => m.InstallBanner),
  { ssr: false },
);

/**
 * Auth session + low-priority PWA shell.
 * Keeps root layout free of eager secondary widgets.
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <IdentityBinder />
      <ThemeSync />
      {children}
      <RegisterSW />
      <InstallBanner />
    </SessionProvider>
  );
}
