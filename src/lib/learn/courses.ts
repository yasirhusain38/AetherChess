export interface CourseStep {
  fen: string;
  prompt: string;
  expectSan: string;
  explain: string;
}

export interface Course {
  slug: string;
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  minutes: number;
  blurb: string;
  steps: CourseStep[];
}

export const COURSES: Course[] = [
  {
    slug: "basic-mates",
    title: "Essential checkmates",
    level: "Beginner",
    minutes: 8,
    blurb: "Queen mate, rook mate, back-rank — the first toolkit.",
    steps: [
      {
        fen: "6k1/5ppp/8/8/8/8/5PPP/6QK w - - 0 1",
        prompt: "Mate in one with the queen.",
        expectSan: "Qa8#",
        explain: "Back-rank: the king has no luft, the queen covers the 8th.",
      },
      {
        fen: "6k1/8/8/8/8/8/8/R5K1 w - - 0 1",
        prompt: "Mate with the rook on the back rank.",
        expectSan: "Ra8#",
        explain: "Same idea with a rook — the king is boxed on the 8th.",
      },
      {
        fen: "8/8/8/4k3/8/8/4Q3/4K3 w - - 0 1",
        prompt: "Give a check that shrinks the box.",
        expectSan: "Qe6+",
        explain: "Queen checks while cutting the king from the 6th rank.",
      },
    ],
  },
  {
    slug: "tactics-forks",
    title: "Knight forks",
    level: "Beginner",
    minutes: 7,
    blurb: "See the fork one move earlier.",
    steps: [
      {
        fen: "rnbqkb1r/pppp1ppp/5n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 3",
        prompt: "Scholar-style mate on f7.",
        expectSan: "Qxf7#",
        explain: "Queen and bishop both attack f7 — classic beginner mate.",
      },
      {
        fen: "rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 3",
        prompt: "The queen is hanging.",
        expectSan: "Nxd5",
        explain: "Develop with tempo: knight takes the exposed queen.",
      },
    ],
  },
  {
    slug: "rook-endgames",
    title: "Rook endgame ideas",
    level: "Intermediate",
    minutes: 10,
    blurb: "Lucena bridge and Philidor hold — the two positions that decide club games.",
    steps: [
      {
        fen: "1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1",
        prompt: "Start the Lucena: check the king away.",
        expectSan: "Rd1+",
        explain: "Drive the king, then build a bridge on the 4th rank.",
      },
      {
        fen: "8/8/8/8/4Pk2/8/3r4/4K2R b - - 0 1",
        prompt: "Philidor: park the rook on the 6th rank.",
        expectSan: "Rd6",
        explain: "Cut the king. When the pawn advances, check from behind.",
      },
    ],
  },
  {
    slug: "immortal-ideas",
    title: "Immortal game ideas",
    level: "Advanced",
    minutes: 8,
    blurb: "Anderssen-style king hunt: sacrifice with a plan.",
    steps: [
      {
        fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq - 6 5",
        prompt: "The Fried Liver sacrifice.",
        expectSan: "Nxf7",
        explain: "Knight takes f7, exposing the king for a lasting attack.",
      },
    ],
  },
];

export function getCourse(slug: string) {
  return COURSES.find((c) => c.slug === slug) ?? null;
}
