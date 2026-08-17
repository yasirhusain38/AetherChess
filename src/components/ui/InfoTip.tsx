"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

/** “i” control — one short, professional definition. Click again or tap outside to close. */
export function InfoTip({
  title,
  children,
  className,
  align = "left",
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span ref={root} className={cn("relative inline-flex items-center align-middle", className)}>
      <button
        type="button"
        className={cn(
          "ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-semibold transition-colors",
          open
            ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
            : "border-white/15 bg-white/5 text-[var(--text-dim)] hover:text-amber-300 hover:border-amber-400/40",
        )}
        aria-label={title ? `What ${title} means` : "What this means"}
        aria-expanded={open}
        aria-controls={id}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        <Info size={12} />
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className={cn(
            "absolute z-[80] top-full mt-1.5 w-[min(18rem,calc(100vw-2rem))] rounded-xl border border-white/12 bg-[#161b22] p-3 text-left shadow-2xl normal-case tracking-normal font-normal",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {title && (
            <span className="block text-[10px] uppercase tracking-wider text-amber-300/90 font-semibold mb-1">
              What this means
            </span>
          )}
          {title && (
            <span className="block font-semibold text-white text-xs mb-1.5">{title}</span>
          )}
          <span className="block text-xs text-[var(--text-muted)] leading-relaxed">{children}</span>
        </span>
      )}
    </span>
  );
}
