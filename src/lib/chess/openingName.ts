import { resolveOpening, type ResolvedOpening } from "@/lib/chess/ecoLookup";
import { walkOpening } from "@/lib/chess/openings";

/** Resolve official opening name + ECO from SAN list (world ECO book). */
export function openingFromSans(sans: string[]): { name: string; eco?: string } {
  const r = resolveOpening(sans);
  if (r.name !== "Unknown opening") return { name: r.name, eco: r.eco };

  if (!sans.length) return { name: "Starting position" };
  try {
    const { path, current } = walkOpening(sans);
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

export function openingDetailFromSans(
  sans: string[],
  explorerName?: { eco?: string; name?: string } | null,
): ResolvedOpening {
  return resolveOpening(sans, explorerName);
}
