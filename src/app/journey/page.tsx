import { pageMeta } from "@/lib/seo";
import { JourneyHub } from "@/components/journey/JourneyHub";

export const metadata = pageMeta({
  title: "Your Chess Journey",
  description:
    "Learn, play, analyze, improve, compete, prepare, and master — one loop from your games. Aether does not invent progress.",
  path: "/journey",
  keywords: [
    "chess journey",
    "personalized chess training",
    "chess improvement plan",
    "chess dna",
  ],
});

export default function JourneyPage() {
  return <JourneyHub />;
}
