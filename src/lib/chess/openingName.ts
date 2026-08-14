import { walkOpening } from "@/lib/chess/openings";

/** Resolve opening name + ECO from SAN list (explorer book). */
export function openingFromSans(sans: string[]): { name: string; eco?: string } {
  if (!sans.length) return { name: "Starting position" };
  try {
    const { path, current } = walkOpening(sans);
    // Prefer deepest named node
    let name = "Unknown opening";
    let eco: string | undefined;
    for (const n of path) {
      if (n.name) {
        name = n.name;
        eco = n.eco ?? eco;
      }
    }
    if (current?.name) {
      name = current.name;
      eco = current.eco ?? eco;
    }
    return { name, eco };
  } catch {
    return { name: "Unknown opening" };
  }
}
