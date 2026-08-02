"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

/** Small “i” button that shows a plain-language explanation */
export function InfoTip({
  title,
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <span className={cn("relative inline-flex items-center align-middle", className)}>
      <button
        type="button"
        className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[var(--text-dim)] hover:text-amber-300 hover:border-amber-400/40 transition-colors"
        aria-label={title || "What is this?"}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
      >
        <Info size={12} />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute z-50 left-0 top-full mt-1 w-56 sm:w-64 rounded-xl border border-white/10 bg-[#1a1f24] p-3 text-left text-xs text-[var(--text-muted)] shadow-xl normal-case tracking-normal font-normal"
        >
          {title && <span className="block font-semibold text-white mb-1">{title}</span>}
          {children}
        </span>
      )}
    </span>
  );
}
