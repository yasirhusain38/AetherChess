"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Brain,
  Calculator,
  ChevronDown,
  Compass,
  Crosshair,
  Eye,
  Gamepad2,
  GraduationCap,
  Home,
  LayoutGrid,
  Medal,
  Newspaper,
  Settings,
  Sparkles,
  Swords,
  Trophy,
  Users,
  Wrench,
  Wifi,
} from "lucide-react";
import { UserMenu } from "@/components/auth/UserMenu";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { EngagementBar } from "@/components/growth/EngagementBar";
import { NotificationBell } from "@/components/growth/NotificationBell";
import { OnboardingModal } from "@/components/growth/OnboardingModal";
import { StreakWeek } from "@/components/growth/StreakWeek";
import { ToastRewardHost } from "@/components/growth/ToastReward";
import { touchSession } from "@/lib/engagement";
import { unlockAudio } from "@/lib/chess/sound";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/review", label: "Review", icon: Sparkles },
  { href: "/train", label: "Train", icon: GraduationCap, badge: "NEW" },
  { href: "/supercoach", label: "Supercoach", icon: Brain },
  { href: "/play", label: "Play", icon: Swords },
  { href: "/scout", label: "Scout", icon: Crosshair },
];

const TOOLS = [
  { href: "/tools/analysis", label: "Analysis board", icon: Sparkles },
  { href: "/tools/editor", label: "Board editor", icon: LayoutGrid },
  { href: "/tools/next-move", label: "Next move", icon: Compass },
  { href: "/tools/elo-calculator", label: "Elo calculator", icon: Calculator },
  { href: "/openings", label: "Opening trainer", icon: BookOpen },
  { href: "/tools", label: "All tools", icon: Wrench },
];

const MORE_LINKS = [
  { href: "/play/live", label: "Live play", icon: Wifi },
  { href: "/watch/live", label: "Spectate", icon: Eye },
  { href: "/profile", label: "Profile", icon: Medal },
  { href: "/games", label: "Games", icon: BookOpen },
  { href: "/leaderboard", label: "Ladder", icon: Medal },
  { href: "/arena", label: "Arenas", icon: Trophy },
  { href: "/intelligence", label: "AI / ML", icon: Sparkles },
  { href: "/blog", label: "Blog", icon: Newspaper },
  { href: "/tournaments", label: "Gauntlet", icon: Trophy },
  { href: "/explore", label: "Explorer", icon: Compass },
  { href: "/studies", label: "Studies", icon: BookOpen },
  { href: "/clubs", label: "Clubs", icon: Users },
  { href: "/watch", label: "Featured", icon: Eye },
  { href: "/settings", label: "Settings", icon: Settings },
];

const HIDE_CHROME = ["/login", "/signup"];

function navActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/play")
    return (
      pathname === "/play" ||
      (pathname.startsWith("/play/") && !pathname.startsWith("/play/live"))
    );
  if (href === "/review") return pathname.startsWith("/review") || pathname.startsWith("/analyze");
  return pathname.startsWith(href);
}

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const minimal = HIDE_CHROME.some((p) => pathname.startsWith(p));
  const [toolsOpen, setToolsOpen] = useState(false);

  useEffect(() => {
    touchSession();
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    setToolsOpen(false);
  }, [pathname]);

  if (minimal) {
    return (
      <div className="aether-bg min-h-dvh flex flex-col">
        <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 page-enter">{children}</main>
        <ToastRewardHost />
      </div>
    );
  }

  const toolsActive = pathname.startsWith("/tools") || pathname.startsWith("/openings");

  return (
    <div className="aether-bg min-h-dvh flex flex-col">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#0d1117]/94 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:px-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="brand-mark flex h-8 w-8 items-center justify-center rounded-xl text-sm group-hover:scale-105 transition-transform">
              Æ
            </span>
            <div className="leading-tight hidden sm:block">
              <div className="text-sm font-semibold tracking-wide">AETHER</div>
              <div className="text-[10px] text-[var(--text-dim)]">
                Free analysis · like Chessigma, deeper prep
              </div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Primary">
            {NAV.map((item) => {
              const active = navActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-all duration-200",
                    active
                      ? "bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(129,182,76,0.25)]"
                      : "text-[var(--text-muted)] hover:text-white hover:bg-white/5",
                  )}
                >
                  <Icon size={15} />
                  {item.label}
                  {"badge" in item && item.badge && (
                    <span className="text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            <div className="relative">
              <button
                type="button"
                className={cn(
                  "flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-all",
                  toolsActive
                    ? "bg-white/10 text-white"
                    : "text-[var(--text-muted)] hover:text-white hover:bg-white/5",
                )}
                onClick={() => setToolsOpen((v) => !v)}
                aria-expanded={toolsOpen}
              >
                <Wrench size={15} />
                Tools
                <ChevronDown size={14} className={cn("transition-transform", toolsOpen && "rotate-180")} />
              </button>
              {toolsOpen && (
                <div className="absolute top-full left-0 mt-1 w-56 panel p-1.5 shadow-2xl z-50">
                  {TOOLS.map((t) => {
                    const Icon = t.icon;
                    return (
                      <Link
                        key={t.href}
                        href={t.href}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
                      >
                        <Icon size={15} className="text-amber-400/90" />
                        {t.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden md:block">
              <StreakWeek compact />
            </div>
            <CommandPalette />
            <NotificationBell />
            <Link
              href="/settings"
              className={cn(
                "btn btn-ghost !p-2",
                pathname.startsWith("/settings") && "bg-white/10 text-white",
              )}
              aria-label="Settings"
            >
              <Settings size={18} />
            </Link>
            <UserMenu />
            <Link href="/play" className="btn btn-primary !py-2 !px-3 !text-xs sm:!text-sm">
              <Gamepad2 size={16} />
              <span className="hidden sm:inline">Play</span>
            </Link>
          </div>
        </div>
        <EngagementBar />
      </header>

      <main
        key={pathname}
        className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 pb-24 lg:pb-8 page-enter"
      >
        {children}
      </main>

      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/5 bg-[#0d1117]/94 backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg items-stretch justify-between px-1 py-1.5">
          {[
            { href: "/review", label: "Review", icon: Sparkles },
            { href: "/train", label: "Train", icon: GraduationCap },
            { href: "/supercoach", label: "Coach", icon: Brain },
            { href: "/play", label: "Play", icon: Swords },
            { href: "/scout", label: "Scout", icon: Crosshair },
            { href: "/tools", label: "Tools", icon: Wrench },
          ].map((item) => {
            const active = navActive(pathname, item.href) || (item.href === "/tools" && toolsActive);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-1 flex-col items-center gap-0.5 rounded-xl px-0.5 py-2 text-[10px] font-medium min-w-[3rem] transition-colors",
                  active ? "text-emerald-400" : "text-[var(--text-dim)]",
                )}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* More links strip for desktop overflow */}
      <div className="hidden xl:block fixed bottom-4 right-4 z-30">
        <details className="panel p-0 overflow-hidden">
          <summary className="px-3 py-2 text-xs cursor-pointer text-[var(--text-muted)] list-none flex items-center gap-1">
            More <ChevronDown size={12} />
          </summary>
          <div className="border-t border-white/5 p-1.5 min-w-[160px]">
            {MORE_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
              >
                <l.icon size={13} />
                {l.label}
              </Link>
            ))}
          </div>
        </details>
      </div>

      <OnboardingModal />
      <ToastRewardHost />
    </div>
  );
}
