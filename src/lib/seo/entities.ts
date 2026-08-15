export interface OpeningEntity {
  slug: string;
  name: string;
  eco: string;
  sans: string[];
  description: string;
}

export const OPENING_ENTITIES: OpeningEntity[] = [
  {
    slug: "sicilian-defense",
    name: "Sicilian Defense",
    eco: "B20–B99",
    sans: ["e4", "c5"],
    description: "1.e4 c5 — the most ambitious reply to e4. Imbalance, counterplay, and a huge tree.",
  },
  {
    slug: "italian-game",
    name: "Italian Game",
    eco: "C50–C54",
    sans: ["e4", "e5", "Nf3", "Nc6", "Bc4"],
    description: "1.e4 e5 2.Nf3 Nc6 3.Bc4 — Giuoco Piano and Two Knights. Fast development, f7 pressure.",
  },
  {
    slug: "ruy-lopez",
    name: "Ruy Lopez",
    eco: "C60–C99",
    sans: ["e4", "e5", "Nf3", "Nc6", "Bb5"],
    description: "The Spanish: long-term pressure on e5 and a professional squeeze.",
  },
  {
    slug: "london-system",
    name: "London System",
    eco: "D00–D02",
    sans: ["d4", "d5", "Bf4"],
    description: "A reliable 1.d4 setup. Same pieces, different pawn breaks.",
  },
  {
    slug: "queens-gambit",
    name: "Queen’s Gambit",
    eco: "D06–D69",
    sans: ["d4", "d5", "c4"],
    description: "1.d4 d5 2.c4 — space and central tension. Declined or accepted.",
  },
  {
    slug: "french-defense",
    name: "French Defense",
    eco: "C00–C19",
    sans: ["e4", "e6"],
    description: "1.e4 e6 — solid structure, light-square bishop problem, counterstrike with …c5.",
  },
  {
    slug: "caro-kann",
    name: "Caro-Kann Defense",
    eco: "B10–B19",
    sans: ["e4", "c6"],
    description: "1.e4 c6 — rock-solid. …d5 without blocking the light-squared bishop.",
  },
  {
    slug: "kings-indian",
    name: "King’s Indian Defense",
    eco: "E60–E99",
    sans: ["d4", "Nf6", "c4", "g6"],
    description: "Hypermodern: let White take the center, then break with …e5 or …c5.",
  },
];
