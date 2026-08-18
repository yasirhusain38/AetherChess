"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Bot,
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
import { BrandMark } from "@/components/brand/BrandMark";
import { AdSkyScraper } from "@/components/ads/AdSkyScraper";
import { UserMenu } from "@/components/auth/UserMenu";
import { ToastRewardHost } from "@/components/growth/ToastReward";
import { touchSession } from "@/lib/engagement";
import { unlockAudio } from "@/lib/chess/sound";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n/messages";
import { useSettings } from "@/lib/hooks/useSettings";

/** Deferred widgets — keep first paint to logo + nav + page content */
const CommandPalette = dynamic(
  () => import("@/components/layout/CommandPalette").then((m) => m.CommandPalette),
  { ssr: false },
);
const EngagementBar = dynamic(
  () => import("@/components/growth/EngagementBar").then((m) => m.EngagementBar),
  { ssr: false },
);
const NotificationBell = dynamic(
  () => import("@/components/growth/NotificationBell").then((m) => m.NotificationBell),
  { ssr: false },
);
const OnboardingModal = dynamic(
  () => import("@/components/growth/OnboardingModal").then((m) => m.OnboardingModal),
  { ssr: false },
);
const DonateButton = dynamic(
  () => import("@/components/donate/DonateButton").then((m) => m.DonateButton),
  { ssr: false },
);


const NAV = [
  { href: "/play", label: "Play", icon: Swords },
  { href: "/train", label: "Train", icon: GraduationCap },
  { href: "/review", label: "Analyze", icon: Sparkles },
  { href: "/intelligence", label: "Intelligence", icon: Brain },
  { href: "/scout", label: "Scout", icon: Crosshair },
];

const TOOLS = [
  { href: "/explore", label: "Opening explorer", icon: Compass },
  { href: "/openings", label: "Opening trainer", icon: BookOpen },
  { href: "/tools/analysis", label: "Analysis board", icon: Sparkles },
  { href: "/tools/editor", label: "Board editor", icon: LayoutGrid },
  { href: "/tools/next-move", label: "Next move", icon: Compass },
  { href: "/tools/elo-calculator", label: "Elo calculator", icon: Calculator },
  { href: "/tools", label: "All tools", icon: Wrench },
];

const MORE_LINKS = [
  { href: "/journey", label: "Journey", icon: Sparkles },
  { href: "/play/live", label: "Live play", icon: Wifi },
  { href: "/play/daily", label: "Correspondence", icon: Wifi },
  { href: "/puzzles", label: "Puzzles", icon: GraduationCap },
  { href: "/learn", label: "Learn hub", icon: BookOpen },
  { href: "/live", label: "Live", icon: Eye },
  { href: "/community", label: "Community", icon: Users },
  { href: "/feed", label: "Feed", icon: Newspaper },
  { href: "/messages", label: "Messages", icon: Users },
  { href: "/calendar", label: "Calendar", icon: Trophy },
  { href: "/broadcast", label: "Broadcast", icon: Eye },
  { href: "/ratings", label: "Ratings", icon: Medal },
  { href: "/pricing", label: "Pricing", icon: Newspaper },
  { href: "/developers", label: "API", icon: Wrench },
  { href: "/coaches", label: "Coaches", icon: GraduationCap },
  { href: "/moderation", label: "Report", icon: Users },
  { href: "/watch/live", label: "Spectate", icon: Eye },
  { href: "/arena", label: "Arenas", icon: Trophy },
  { href: "/tournaments", label: "Gauntlet", icon: Trophy },
  { href: "/explore", label: "Explorer", icon: Compass },
  { href: "/scout/twins", label: "Twin ladder", icon: Bot },
  { href: "/train?mode=mine", label: "Puzzles from games", icon: GraduationCap },
  { href: "/profile", label: "Profile", icon: Medal },
  { href: "/games", label: "My Games", icon: BookOpen },
  { href: "/database", label: "Database", icon: BookOpen },
  { href: "/train/retry", label: "Retry mistakes", icon: GraduationCap },
  { href: "/leaderboard", label: "Ladder", icon: Medal },
  { href: "/intelligence", label: "AI / ML", icon: Sparkles },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/blog", label: "Blog", icon: Newspaper },
  { href: "/learn/endgames", label: "Endgames", icon: BookOpen },
  { href: "/compare", label: "vs Chess.com", icon: Newspaper },
  { href: "/studies", label: "Studies", icon: BookOpen },
  { href: "/clubs", label: "Clubs", icon: Users },
  { href: "/watch", label: "Featured", icon: Eye },
  { href: "/settings", label: "Settings", icon: Settings },
];

const MOBILE_NAV = [
  { href: "/play", label: "Play", icon: Swords },
  { href: "/train", label: "Train", icon: GraduationCap },
  { href: "/review", label: "Analyze", icon: Sparkles },
  { href: "/intelligence", label: "DNA", icon: Brain },
  { href: "/scout", label: "Scout", icon: Crosshair },
];

const HIDE_CHROME = ["/login", "/signup"];

function navActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/play")
    return pathname === "/play" || pathname.startsWith("/play/daily") || pathname.startsWith("/play/challenge");
  if (href === "/review")
    return (
      pathname.startsWith("/review") ||
      pathname.startsWith("/analyze") ||
      pathname.startsWith("/explore") ||
      pathname.startsWith("/games") ||
      pathname.startsWith("/studies")
    );
  if (href === "/train")
    return (
      pathname.startsWith("/train") ||
      pathname.startsWith("/puzzles") ||
      pathname.startsWith("/learn") ||
      pathname.startsWith("/openings") ||
      pathname.startsWith("/supercoach")
    );
  if (href === "/intelligence")
    return (
      pathname.startsWith("/intelligence") ||
      pathname.startsWith("/journey")
    );
  if (href === "/scout")
    return (
      pathname.startsWith("/scout")
    );
  return pathname.startsWith(href);
}

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { settings } = useSettings();
  const loc = settings.locale || "en";
  const minimal = HIDE_CHROME.some((p) => pathname.startsWith(p));
  const [toolsOpen, setToolsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [chromeReady, setChromeReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const ready = () => {
      if (!cancelled) setChromeReady(true);
    };
    // Prefer idle, fall back to short timeout (typed without narrowing issues)
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | undefined;
    let readyTimeout: ReturnType<typeof setTimeout> | undefined;
    let touchTimeout: ReturnType<typeof setTimeout> | undefined;
    if (typeof w.requestIdleCallback === "function") {
      idleId = w.requestIdleCallback(ready, { timeout: 1200 });
    } else {
      readyTimeout = setTimeout(ready, 200);
    }
    // engagement can wait a tick so route JS paints first
    touchTimeout = setTimeout(() => {
      if (!cancelled) touchSession();
    }, 0);
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true, passive: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      cancelled = true;
      if (idleId != null && typeof w.cancelIdleCallback === "function") {
        w.cancelIdleCallback(idleId);
      }
      if (readyTimeout != null) clearTimeout(readyTimeout);
      if (touchTimeout != null) clearTimeout(touchTimeout);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    setToolsOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  if (minimal) {
    return (
      <div className="aether-bg min-h-dvh flex flex-col">
        <main id="main" className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 page-enter">{children}</main>
        <ToastRewardHost />
      </div>
    );
  }

  const toolsActive = pathname.startsWith("/tools") || pathname.startsWith("/openings");

  return (
    <div className="aether-bg min-h-dvh flex flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[80] focus:rounded-lg focus:bg-emerald-600 focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[var(--bg-void)]/94 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:px-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group" prefetch>
            <BrandMark
              size={32}
              priority
              className="h-8 w-8 group-hover:scale-105 transition-transform will-change-transform"
            />
            <div className="leading-tight hidden sm:block">
              <div className="text-sm font-semibold tracking-wide">Aether Chess</div>
              <div className="text-[10px] text-[var(--text-dim)]">
                Free analysis · scout deeper
              </div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Primary">
            {NAV.map((item) => {
              const active = navActive(pathname, item.href);
              const Icon = item.icon;
              const labelKey =
                item.href === "/play"
                  ? "nav.play"
                  : item.href === "/train"
                    ? "nav.train"
                    : item.href === "/review"
                      ? "nav.analyze"
                      : item.href === "/intelligence"
                        ? "nav.intelligence"
                        : "";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={item.href === "/play" || item.href === "/review"}
                  className={cn(
                    "flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors duration-150",
                    active
                      ? "bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(129,182,76,0.25)]"
                      : "text-[var(--text-muted)] hover:text-white hover:bg-white/5",
                  )}
                >
                  <Icon size={15} />
                  {labelKey ? t(loc, labelKey) : item.label}
                </Link>
              );
            })}

            <div className="relative">
              <button
                type="button"
                className={cn(
                  "flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors",
                  toolsActive
                    ? "bg-white/10 text-white"
                    : "text-[var(--text-muted)] hover:text-white hover:bg-white/5",
                )}
                onClick={() => setToolsOpen((v) => !v)}
                aria-expanded={toolsOpen}
                aria-haspopup="menu"
                aria-label="Tools menu"
              >
                <Wrench size={15} aria-hidden />
                Tools
                <ChevronDown size={14} className={cn("transition-transform", toolsOpen && "rotate-180")} aria-hidden />
              </button>
              {toolsOpen && (
                <div className="absolute top-full left-0 mt-1 w-56 panel p-1.5 shadow-2xl z-50">
                  {TOOLS.map((t) => {
                    const Icon = t.icon;
                    return (
                      <Link
                        key={t.href}
                        href={t.href}
                        prefetch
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

            <div className="relative">
              <button
                type="button"
                className={cn(
                  "flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors",
                  moreOpen
                    ? "bg-white/10 text-white"
                    : "text-[var(--text-muted)] hover:text-white hover:bg-white/5",
                )}
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                aria-label="More pages"
              >
                More
                <ChevronDown size={14} className={cn("transition-transform", moreOpen && "rotate-180")} aria-hidden />
              </button>
              {moreOpen && (
                <div className="absolute top-full right-0 mt-1 w-52 panel p-1.5 shadow-2xl z-50 max-h-[70vh] overflow-y-auto">
                  {MORE_LINKS.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      prefetch={false}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
                    >
                      <l.icon size={14} className="text-amber-400/90" />
                      {l.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            {chromeReady && <DonateButton />}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {chromeReady && (
              <span className="lg:hidden">
                <DonateButton compact />
              </span>
            )}
            {chromeReady && <CommandPalette />}
            {chromeReady && <NotificationBell />}
            <Link
              href="/settings"
              prefetch={false}
              className={cn(
                "btn btn-ghost !p-2",
                pathname.startsWith("/settings") && "bg-white/10 text-white",
              )}
              aria-label="Settings"
            >
              <Settings size={18} />
            </Link>
            <UserMenu />
            <Link href="/play" prefetch className="btn btn-primary !py-2 !px-3 !text-xs sm:!text-sm">
              <Gamepad2 size={16} />
              <span className="hidden sm:inline">Play</span>
            </Link>
          </div>
        </div>
        {/* Fixed slot prevents CLS when engagement chrome hydrates */}
        <div className="min-h-[52px] border-b border-white/5 bg-[#0f160f]/95">
          {chromeReady ? <EngagementBar /> : (
            <div className="mx-auto max-w-7xl px-4 h-[36px]" aria-hidden />
          )}
        </div>
      </header>

      <div className="flex-1 mx-auto w-full max-w-[90rem] px-4 py-6 pb-24 lg:pb-8 flex gap-4 items-start">
        <main
          id="main"
          key={pathname}
          className="flex-1 min-w-0 max-w-7xl mx-auto page-enter"
        >
          {children}
        </main>
        <aside className="hidden xl:block w-[160px] shrink-0 sticky top-20">
          <AdSkyScraper />
        </aside>
      </div>

      <footer className="hidden lg:block border-t border-white/5 bg-[var(--bg-void)] content-auto">
        <div className="mx-auto max-w-7xl px-4 py-8 grid sm:grid-cols-4 gap-6 text-sm">
          <div>
            <div className="font-semibold mb-2">Aether Chess</div>
            <p className="text-xs text-[var(--text-dim)] leading-relaxed">
              Free chess analysis, scouting, training, and live play. No daily review cap.
            </p>
          </div>
          <div>
            <div className="section-title mb-2">Play</div>
            <ul className="space-y-1.5 text-[var(--text-muted)]">
              <li>
                <Link href="/play" prefetch className="hover:text-white">
                  vs Bots
                </Link>
              </li>
              <li>
                <Link href="/play/live" prefetch className="hover:text-white">
                  Live multiplayer
                </Link>
              </li>
              <li>
                <Link href="/arena" prefetch={false} className="hover:text-white">
                  Arenas
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <div className="section-title mb-2">Learn</div>
            <ul className="space-y-1.5 text-[var(--text-muted)]">
              <li>
                <Link href="/review" prefetch className="hover:text-white">
                  Game review
                </Link>
              </li>
              <li>
                <Link href="/train" prefetch className="hover:text-white">
                  Train
                </Link>
              </li>
              <li>
                <Link href="/supercoach" prefetch={false} className="hover:text-white">
                  Supercoach
                </Link>
              </li>
              <li>
                <Link href="/scout" prefetch className="hover:text-white">
                  Scout
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <div className="section-title mb-2">More</div>
            <ul className="space-y-1.5 text-[var(--text-muted)]">
              <li>
                <Link href="/blog" prefetch={false} className="hover:text-white">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/donate" prefetch={false} className="hover:text-white">
                  Donate
                </Link>
              </li>
              <li>
                <Link href="/tools" prefetch={false} className="hover:text-white">
                  Tools
                </Link>
              </li>
              <li>
                <Link href="/leaderboard" prefetch={false} className="hover:text-white">
                  Leaderboard
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>

      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/5 bg-[var(--bg-void)]/94 backdrop-blur-md"
        aria-label="Mobile"
      >
        <div className="mx-auto flex max-w-lg items-stretch justify-between px-1 py-1.5">
          {MOBILE_NAV.map((item) => {
            const active =
              navActive(pathname, item.href) ||
              (item.href === "/tools" && toolsActive);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch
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

      {chromeReady && <OnboardingModal />}
      <ToastRewardHost />
    </div>
  );
}
