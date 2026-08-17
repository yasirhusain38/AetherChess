/**
 * Documented first-use / famous-game notes for well-known openings.
 * Years are historical references, not a claim that no earlier game exists.
 * Live master games on the board still come from the explorer (player + year).
 */
export type OpeningOrigin = {
  /** Match if the official name starts with this (case-insensitive). */
  match: string;
  year: number;
  who: string;
  game?: string;
  note: string;
};

export const OPENING_ORIGINS: OpeningOrigin[] = [
  { match: "Ruy Lopez", year: 1561, who: "Ruy López de Segura", note: "Described in his 1561 treatise Libro de la invención liberal y arte del juego del Axedrez." },
  { match: "Italian Game", year: 1620, who: "Gioachino Greco", note: "Giuoco Piano lines appear in Greco’s manuscripts from the early 1600s." },
  { match: "Giuoco Piano", year: 1620, who: "Gioachino Greco", note: "Quiet Italian — among the oldest recorded open-game systems." },
  { match: "Evans Gambit", year: 1827, who: "William Davies Evans", note: "Introduced by Capt. Evans; later made famous in romantic-era master play." },
  { match: "King's Gambit", year: 1561, who: "Ruy López de Segura / Greco", note: "Among the oldest attacking openings; Greco analyzed many accepted lines." },
  { match: "Sicilian Defense", year: 1594, who: "Giulio Cesare Polerio", note: "Polerio recorded 1…c5 in the 1590s; later named “Sicilian” by Greco and others." },
  { match: "French Defense", year: 1834, who: "Paris vs London correspondence", note: "Named after the Paris team’s 1…e6 in the 1834 London–Paris correspondence match." },
  { match: "Caro-Kann Defense", year: 1886, who: "Horatio Caro & Marcus Kann", note: "Analyzed independently by Caro and Kann in the 1880s." },
  { match: "Scandinavian Defense", year: 1475, who: "Lucena / Göttingen manuscript", note: "1…d5 is one of the earliest recorded replies to 1.e4." },
  { match: "Alekhine Defense", year: 1921, who: "Alexander Alekhine", note: "Alekhine played 1…Nf6 vs Endre Steiner at Budapest 1921." },
  { match: "Pirc Defense", year: 1950, who: "Vasja Pirc", note: "Modern-classical …d6/…Nf6/…g6 system associated with Pirc in the mid-20th century." },
  { match: "Modern Defense", year: 1860, who: "19th-century masters", note: "…g6 systems appear in the 1800s; later organized as the Modern/Robatsch." },
  { match: "Petrov", year: 1794, who: "Alexander Petrov", note: "Also called the Russian Game; Petrov analyzed 2…Nf6 in the late 18th century." },
  { match: "Russian Game", year: 1794, who: "Alexander Petrov", note: "Petrov’s analysis of 1.e4 e5 2.Nf3 Nf6." },
  { match: "Philidor Defense", year: 1749, who: "François-André Danican Philidor", note: "Philidor’s L’analyze des échecs (1749) treats 2…d6." },
  { match: "Scotch Game", year: 1824, who: "Edinburgh vs London", note: "Named after the 1824 correspondence match between Edinburgh and London." },
  { match: "Two Knights Defense", year: 1580, who: "Polerio / Greco", note: "Open-game two-knights lines are in late-Renaissance Italian manuscripts." },
  { match: "Four Knights Game", year: 1600, who: "Italian manuscripts", note: "Symmetrical knight development is among the oldest open-game setups." },
  { match: "Vienna Game", year: 1850, who: "Vienna masters", note: "1.e4 e5 2.Nc3 became a Vienna specialty in the 19th century." },
  { match: "Queen's Gambit", year: 1490, who: "Göttingen manuscript / Lucena", note: "2.c4 after 1.d4 d5 is in the earliest printed chess books." },
  { match: "Queen's Gambit Declined", year: 1490, who: "Lucena / 19th-century masters", note: "The declined form is as old as the gambit itself; Steinitz and Tarrasch shaped the modern theory." },
  { match: "Queen's Gambit Accepted", year: 1490, who: "Lucena", note: "Accepting 2.c4 is in the earliest European manuscripts." },
  { match: "Slav Defense", year: 1920, who: "Slavic masters (Alekhine, Bogoljubov)", note: "…c6 vs the Queen’s Gambit became a mainstay in the early 20th century." },
  { match: "King's Indian Defense", year: 1920, who: "Nimzowitsch / Réti hypermoderns", note: "Hypermodern 1920s; later a world-championship weapon for Bronstein, Geller, Fischer, Kasparov." },
  { match: "Grünfeld Defense", year: 1922, who: "Ernst Grünfeld", note: "Grünfeld introduced 1.d4 Nf6 2.c4 g6 3.Nc3 d5 vs Alekhine, Vienna 1922." },
  { match: "Nimzo-Indian Defense", year: 1913, who: "Aron Nimzowitsch", note: "Nimzowitsch’s …Bb4 vs 3.Nc3 — a foundation of hypermodern play." },
  { match: "Queen's Indian Defense", year: 1920, who: "Nimzowitsch / Capablanca", note: "…b6 Indian system developed with the hypermodern school." },
  { match: "Bogo-Indian Defense", year: 1920, who: "Efim Bogoljubov", note: "…Bb4+ vs 3.Nf3, associated with Bogoljubov." },
  { match: "Benoni Defense", year: 1825, who: "Aaron Reinganum", note: "Named from Reinganum’s 1825 pamphlet Ben-Oni (“son of sorrow”)." },
  { match: "Benko Gambit", year: 1960, who: "Pal Benko", note: "Popularized by Benko in the 1960s (also the Volga Gambit)." },
  { match: "Dutch Defense", year: 1789, who: "Elias Stein", note: "Stein recommended 1…f5 in Nouvel essai sur le jeu des échecs (1789)." },
  { match: "English Opening", year: 1843, who: "Howard Staunton", note: "Staunton used 1.c4 in the 1843 match vs Saint-Amant." },
  { match: "Réti Opening", year: 1923, who: "Richard Réti", note: "Réti’s 1.Nf3 / 2.c4 vs world champions in the 1920s." },
  { match: "Zukertort Opening", year: 1880, who: "Johannes Zukertort", note: "1.Nf3 as a flexible first move, associated with Zukertort." },
  { match: "London System", year: 1922, who: "London 1922 tournament", note: "The Bf4 setup was widely used at London 1922." },
  { match: "Trompowsky Attack", year: 1930, who: "Octávio Trompowsky", note: "2.Bg5 vs 1…Nf6, practiced by Trompowsky in the 1930s–40s." },
  { match: "Catalan Opening", year: 1929, who: "Savielly Tartakower", note: "Tartakower introduced the name at the 1929 Barcelona / Catalonia event." },
  { match: "King's Indian Attack", year: 1950, who: "Robert Fischer / Barcza", note: "The Nf3/g3/d3 setup as a White system; Fischer used it often." },
  { match: "Bird Opening", year: 1873, who: "Henry Bird", note: "1.f4 as a regular weapon of Henry Bird in the 19th century." },
  { match: "Nimzo-Larsen Attack", year: 1920, who: "Nimzowitsch / Bent Larsen", note: "1.b3 — Nimzowitsch pioneered it; Larsen revived it." },
  { match: "Polish Opening", year: 1924, who: "Savielly Tartakower", note: "1.b4, also the Sokolsky/Orangutan (Tartakower, New York 1924)." },
  { match: "King's Pawn Game", year: 1490, who: "Lucena / Göttingen manuscript", note: "1.e4 is the oldest mainstream first move in recorded European chess." },
  { match: "Queen's Pawn Game", year: 1490, who: "Lucena / Göttingen manuscript", note: "1.d4 appears in the earliest surviving European game scores." },
  { match: "Open Game", year: 1490, who: "Lucena", note: "1.e4 e5 is the classical open game from the first printed chess books." },
];

export function originForName(name: string | null | undefined): OpeningOrigin | null {
  if (!name) return null;
  const n = name.toLowerCase();
  let best: OpeningOrigin | null = null;
  for (const o of OPENING_ORIGINS) {
    if (n.startsWith(o.match.toLowerCase()) || n.includes(o.match.toLowerCase())) {
      if (!best || o.match.length > best.match.length) best = o;
    }
  }
  return best;
}
