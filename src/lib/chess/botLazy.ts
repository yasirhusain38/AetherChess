/**
 * Dynamic imports for bot/engine so play lobby HTML/JS is not blocked by
 * minimax + neural ranking until a game actually needs a bot move.
 */

export type LazyBotMove = {
  from: string;
  to: string;
  promotion?: string;
  san?: string;
} | null;

export async function lazyPickBotMove(
  fen: string,
  config: {
    name: string;
    rating: number;
    style: string;
    errorRate: number;
    aggression: number;
    solidity: number;
    repertoire?: string[];
    useDeepEngine?: boolean;
    blurb?: string;
  },
  historySans: string[] = [],
): Promise<LazyBotMove> {
  const { pickBotMove } = await import("@/lib/chess/bot");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return pickBotMove(fen, config as any, historySans);
}

export async function lazyEngineMove(fen: string, depth = 2): Promise<LazyBotMove> {
  const { engineMove } = await import("@/lib/chess/engine");
  return engineMove(fen, depth);
}

export async function lazyBotDelayMs(
  config: { rating: number },
  timeLeftMs: number,
): Promise<number> {
  const { botDelayMs } = await import("@/lib/chess/bot");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return botDelayMs(config as any, timeLeftMs);
}
