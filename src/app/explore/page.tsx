"use client";

import { OpeningExplorer } from "@/components/explore/OpeningExplorer";
import { PersonalOpenings } from "@/components/openings/PersonalOpenings";

export default function ExplorePage() {
  return (
    <div className="fade-up space-y-6">
      <PersonalOpenings />
      <OpeningExplorer />
    </div>
  );
}
