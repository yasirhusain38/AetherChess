export interface CalendarEvent {
  id: string;
  name: string;
  start: string;
  end: string;
  location: string;
  kind: "fide" | "major" | "online" | "aether";
  href?: string;
  note: string;
}

/** Public-knowledge / Aether-hosted listings — not a live FIDE feed. */
export const CALENDAR: CalendarEvent[] = [
  {
    id: "candidates-style",
    name: "World Championship cycle (public dates)",
    start: "2026-03-01",
    end: "2026-04-30",
    location: "TBD / FIDE",
    kind: "fide",
    href: "https://www.fide.com",
    note: "Follow FIDE for official pairings. Aether does not host the over-the-board event.",
  },
  {
    id: "olympiad-ref",
    name: "Chess Olympiad (reference)",
    start: "2026-09-01",
    end: "2026-09-15",
    location: "FIDE host city",
    kind: "fide",
    href: "https://www.fide.com",
    note: "National teams. Watch official broadcast; import PGNs here after rounds.",
  },
  {
    id: "aether-blitz-daily",
    name: "Aether Daily Blitz Arena",
    start: new Date().toISOString().slice(0, 10),
    end: new Date().toISOString().slice(0, 10),
    location: "Aether · online",
    kind: "aether",
    href: "/arena",
    note: "Honor-system arena on Aether. Self-reported results until pairing exists.",
  },
  {
    id: "aether-gauntlet",
    name: "Aether Bot Gauntlet",
    start: new Date().toISOString().slice(0, 10),
    end: new Date().toISOString().slice(0, 10),
    location: "Aether · this device",
    kind: "online",
    href: "/tournaments",
    note: "Five-round bot event. Local ratings only.",
  },
];
