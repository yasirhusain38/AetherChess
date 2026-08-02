"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallBanner() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem("aether.pwa.dismiss") === "1") return;
    // already standalone
    if (window.matchMedia("(display-mode: standalone)").matches) return;

    const onBip = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setHidden(false);
    };
    window.addEventListener("beforeinstallprompt", onBip);
    return () => window.removeEventListener("beforeinstallprompt", onBip);
  }, []);

  if (hidden || !deferred) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-4 left-4 right-4 z-50 mx-auto max-w-md panel p-3 flex items-center gap-3 shadow-2xl border-emerald-500/25">
      <Download className="text-emerald-400 shrink-0" size={20} />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold">Install Aether</div>
        <p className="text-[11px] text-[var(--text-muted)]">
          Add to home screen for faster play offline shell.
        </p>
      </div>
      <button
        type="button"
        className="btn btn-primary !py-1.5 !text-xs shrink-0"
        onClick={async () => {
          await deferred.prompt();
          setHidden(true);
        }}
      >
        Install
      </button>
      <button
        type="button"
        className="btn btn-ghost !p-1.5 shrink-0"
        aria-label="Dismiss"
        onClick={() => {
          localStorage.setItem("aether.pwa.dismiss", "1");
          setHidden(true);
        }}
      >
        <X size={16} />
      </button>
    </div>
  );
}
