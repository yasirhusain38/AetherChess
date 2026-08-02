"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function ShareActions({
  path,
  text,
  username,
}: {
  path: string;
  text: string;
  username: string;
}) {
  const [copied, setCopied] = useState(false);

  const absolute =
    typeof window !== "undefined" ? `${window.location.origin}${path}` : path;

  const copy = async () => {
    const url =
      typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
    await navigator.clipboard.writeText(`${text}\n${url}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const tweet = () => {
    const url =
      typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
    const u = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    window.open(u, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn btn-primary flex-1" onClick={copy} aria-label={copied ? "Link copied" : "Copy card link"}>
        {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
        {copied ? "Copied" : "Copy card link"}
      </button>
      <button type="button" className="btn btn-secondary" onClick={tweet} aria-label="Post to X">
        <Share2 size={16} aria-hidden />
        Post
      </button>
      <p className="w-full text-[10px] text-[var(--text-dim)] break-all">{absolute}</p>
      <p className="w-full text-[11px] text-[var(--text-muted)]">
        Shared cards drive viral loops — every prep report is a free ad for Aether.
      </p>
    </div>
  );
}
