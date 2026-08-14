"use client";

import { OpeningExplorer } from "@/components/explore/OpeningExplorer";

export function BlogBody({
  nodes,
  embedExplorer,
  initialSans,
}: {
  nodes: React.ReactNode;
  embedExplorer?: boolean;
  initialSans?: string[];
}) {
  return (
    <div className="panel p-6 sm:p-8">
      {nodes}
      {embedExplorer && (
        <div className="mt-8 pt-6 border-t border-white/10">
          <div className="section-title mb-3">Try the position in the explorer</div>
          <OpeningExplorer
            key={initialSans?.join(" ") ?? "start"}
            compact
            initialSans={initialSans}
          />
        </div>
      )}
    </div>
  );
}
