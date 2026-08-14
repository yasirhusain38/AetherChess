export interface EndgameDrill {
  id: string;
  name: string;
  category: "King & Pawn" | "Rook" | "Minor" | "Queen" | "Basic mates";
  fen: string;
  side: "w" | "b";
  goal: "win" | "draw";
  idea: string;
  /** First key move if known */
  keySan?: string;
}

export const ENDGAME_DRILLS: EndgameDrill[] = [
  {
    id: "kq-k",
    name: "Queen vs King",
    category: "Basic mates",
    fen: "8/8/8/4k3/8/8/8/4K2Q w - - 0 1",
    side: "w",
    goal: "win",
    idea: "Box the king to the edge, then mate with king opposition.",
    keySan: "Qd5+",
  },
  {
    id: "kr-k",
    name: "Rook vs King",
    category: "Basic mates",
    fen: "8/8/8/4k3/8/8/8/4K2R w - - 0 1",
    side: "w",
    goal: "win",
    idea: "Cut the king with the rook, bring your king, mate on the edge.",
    keySan: "Re1+",
  },
  {
    id: "krr-k",
    name: "Two rooks mate",
    category: "Basic mates",
    fen: "8/8/8/4k3/8/8/8/R3K2R w - - 0 1",
    side: "w",
    goal: "win",
    idea: "Lawnmower: one rook checks, the other cuts the next rank.",
  },
  {
    id: "opposition",
    name: "Direct opposition",
    category: "King & Pawn",
    fen: "8/8/8/4k3/8/4K3/4P3/8 w - - 0 1",
    side: "w",
    goal: "win",
    idea: "Take the opposition, then outflank to escort the pawn.",
    keySan: "Kd3",
  },
  {
    id: "kpk-critical",
    name: "Critical square",
    category: "King & Pawn",
    fen: "8/8/8/8/4P3/8/8/4K1k1 w - - 0 1",
    side: "w",
    goal: "win",
    idea: "King in front of the pawn on a critical square.",
  },
  {
    id: "lucena",
    name: "Lucena position",
    category: "Rook",
    fen: "1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1",
    side: "w",
    goal: "win",
    idea: "Build a bridge: rook to 4th rank, king out, hide from checks.",
    keySan: "Rd1+",
  },
  {
    id: "philidor",
    name: "Philidor defense",
    category: "Rook",
    fen: "8/8/8/8/4Pk2/8/3r4/4K2R b - - 0 1",
    side: "b",
    goal: "draw",
    idea: "Keep the rook on the 6th rank until the pawn advances, then check from behind.",
  },
  {
    id: "vancura",
    name: "Vancura idea",
    category: "Rook",
    fen: "8/8/8/8/R7/p7/7r/4K2k b - - 0 1",
    side: "b",
    goal: "draw",
    idea: "Lateral checks vs a rook pawn — stay on the 6th rank.",
  },
  {
    id: "bishop-wrong",
    name: "Wrong bishop + rook pawn",
    category: "Minor",
    fen: "7k/8/8/8/8/7P/6B1/6K1 w - - 0 1",
    side: "w",
    goal: "draw",
    idea: "Bishop does not control the promotion square — Black just sits in the corner.",
  },
  {
    id: "knight-corner",
    name: "Knight + pawn vs king",
    category: "Minor",
    fen: "8/8/8/8/8/7N/6P1/6K1 w - - 0 1",
    side: "w",
    goal: "win",
    idea: "Don’t stalemate. Use the knight to lose a tempo.",
  },
  {
    id: "q-vs-r",
    name: "Queen vs rook (start)",
    category: "Queen",
    fen: "8/8/8/4k3/8/8/4K3/Q3r3 w - - 0 1",
    side: "w",
    goal: "win",
    idea: "Force the rook away from the king, then fork or mate.",
  },
  {
    id: "triangulation",
    name: "Triangulation",
    category: "King & Pawn",
    fen: "8/8/8/3k4/2pP4/2K5/8/8 w - - 0 1",
    side: "w",
    goal: "win",
    idea: "Lose a tempo with the king so Black must give way.",
  },
];
