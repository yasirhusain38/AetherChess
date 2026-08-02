/** 12 piece SVGs — preloading kills the 32-request board waterfall on first game paint. */
export const PIECE_PATHS = [
  "/pieces/cburnett/wK.svg",
  "/pieces/cburnett/wQ.svg",
  "/pieces/cburnett/wR.svg",
  "/pieces/cburnett/wB.svg",
  "/pieces/cburnett/wN.svg",
  "/pieces/cburnett/wP.svg",
  "/pieces/cburnett/bK.svg",
  "/pieces/cburnett/bQ.svg",
  "/pieces/cburnett/bR.svg",
  "/pieces/cburnett/bB.svg",
  "/pieces/cburnett/bN.svg",
  "/pieces/cburnett/bP.svg",
] as const;

/** Server-safe link tags for layout <head> */
export function PiecePreloadLinks() {
  return (
    <>
      {PIECE_PATHS.map((href) => (
        <link key={href} rel="preload" href={href} as="image" type="image/svg+xml" />
      ))}
    </>
  );
}

/** Client-side warm for routes without layout preload */
export function warmPieceCache() {
  if (typeof window === "undefined") return;
  for (const href of PIECE_PATHS) {
    const img = new Image();
    img.decoding = "async";
    img.src = href;
  }
}
