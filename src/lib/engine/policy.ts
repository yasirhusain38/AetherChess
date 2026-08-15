/**
 * Engine layer policy
 * -----------------
 * - Legality: chess.js (deterministic).
 * - Evaluation: Stockfish 18 WASM in a Worker (`stockfishClient.ts`). Never on the UI thread.
 * - Fallback: shallow JS classifier if WASM fails — labeled as such.
 * - Cloud / queue: not deployed. POST /api/v1/analysis only returns a review URL.
 * - MultiPV: Stockfish client already requests 2–3; UI shows stored PV.
 * - AI language (coach) never invents moves outside the stored PV.
 */
export const ENGINE_POLICY = {
  legal: "chess.js",
  eval: "stockfish-18-wasm-worker",
  uiThread: false,
  cloud: false,
} as const;
