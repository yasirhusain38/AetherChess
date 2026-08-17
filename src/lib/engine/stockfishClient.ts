/**
 * Stockfish 18 WASM client (nmrugg stockfish.js builds in /public/engine).
 * Prefers multi-thread lite when SharedArrayBuffer is available; falls back to single-thread.
 */

export type EngineLine = {
  multipv: number;
  depth: number;
  scoreCp: number | null;
  mate: number | null;
  pv: string[];
};

export type EngineInfo = {
  depth: number;
  multipv: number;
  scoreCp: number | null;
  mate: number | null;
  pv: string[];
  nodes: number;
  nps: number;
  /** Ranked MultiPV lines (1 = best). */
  lines: EngineLine[];
};

type Listener = (line: string) => void;

function supportsThreads(): boolean {
  try {
    return typeof SharedArrayBuffer !== "undefined" && crossOriginIsolated === true;
  } catch {
    return false;
  }
}

export class StockfishClient {
  private worker: Worker | null = null;
  private ready = false;
  private queue: Array<{
    resolve: (v: EngineInfo) => void;
    reject: (e: Error) => void;
    onPartial?: (info: EngineInfo) => void;
  }> = [];
  private current: {
    resolve: (v: EngineInfo) => void;
    reject: (e: Error) => void;
    onPartial?: (info: EngineInfo) => void;
    best: EngineInfo;
    byMpv: Map<number, EngineLine>;
  } | null = null;
  private listeners = new Set<Listener>();
  private engineLabel = "Stockfish 18";

  get label() {
    return this.engineLabel;
  }

  get isReady() {
    return this.ready;
  }

  async init(): Promise<void> {
    if (this.worker && this.ready) return;

    // Workers resolve stockfish.wasm next to the .js file (see nmrugg build).
    // Multi-thread build needs SharedArrayBuffer (COOP/COEP). Single-thread is default-safe.
    const useMt = supportsThreads();
    const script = useMt ? "/engine/mt/stockfish.js" : "/engine/stockfish.js";
    this.engineLabel = useMt
      ? "Stockfish 18 (multi-thread lite)"
      : "Stockfish 18 (single-thread lite)";

    await new Promise<void>((resolve, reject) => {
      try {
        const w = new Worker(script);
        this.worker = w;
        let resolved = false;

        const onMsg = (e: MessageEvent) => {
          const line = String(e.data ?? "");
          this.listeners.forEach((l) => l(line));
          this.handleLine(line);
          if (!resolved && (line.includes("uciok") || line.includes("readyok"))) {
            // wait for readyok after isready
          }
        };

        w.onerror = (err) => {
          if (!resolved) {
            resolved = true;
            reject(new Error(err.message || "Stockfish worker failed"));
          }
        };
        w.onmessage = onMsg;

        w.postMessage("uci");
        // Wait for uciok
        const waitUci = (line: string) => {
          if (line === "uciok" || line.includes("uciok")) {
            this.listeners.delete(waitUci);
            w.postMessage("setoption name Threads value " + (useMt ? "2" : "1"));
            w.postMessage("setoption name Hash value 64");
            w.postMessage("setoption name MultiPV value 3");
            w.postMessage("isready");
          }
          if (line === "readyok") {
            this.listeners.delete(waitReady);
            this.ready = true;
            if (!resolved) {
              resolved = true;
              resolve();
            }
          }
        };
        const waitReady = waitUci;
        this.listeners.add(waitUci);
        // Timeout fallback
        window.setTimeout(() => {
          if (!resolved) {
            // force ready after 8s if engine hung mid-init
            this.ready = true;
            resolved = true;
            resolve();
          }
        }, 8000);
      } catch (e) {
        reject(e instanceof Error ? e : new Error("Worker init failed"));
      }
    });
  }

  private handleLine(line: string) {
    if (!this.current) return;
    if (line.startsWith("info ")) {
      const info = parseInfo(line);
      if (info.depth > 0 && (info.scoreCp != null || info.mate != null) && info.pv.length) {
        const mpv = info.multipv || 1;
        this.current.byMpv.set(mpv, {
          multipv: mpv,
          depth: info.depth,
          scoreCp: info.scoreCp,
          mate: info.mate,
          pv: info.pv,
        });
        if (mpv === 1) {
          this.current.best = mergeInfo(this.current.best, info);
        }
        this.current.best = {
          ...this.current.best,
          lines: [...this.current.byMpv.values()].sort((a, b) => a.multipv - b.multipv),
        };
        this.current.onPartial?.({ ...this.current.best });
      }
    }
    if (line.startsWith("bestmove")) {
      const cur = this.current;
      this.current = null;
      cur.resolve(cur.best);
      this.pump();
    }
  }

  private pump() {
    if (this.current || !this.queue.length || !this.worker) return;
    const next = this.queue.shift()!;
    this.current = {
      ...next,
      best: emptyInfo(),
      byMpv: new Map(),
    };
  }

  stop() {
    this.worker?.postMessage("stop");
  }

  async analyzeFen(
    fen: string,
    opts: {
      depth?: number;
      movetime?: number;
      multipv?: number;
      onPartial?: (info: EngineInfo) => void;
    } = {},
  ): Promise<EngineInfo> {
    if (!this.worker) await this.init();
    const depth = opts.depth ?? 14;
    const multipv = opts.multipv ?? 2;

    return new Promise((resolve, reject) => {
      this.queue.push({ resolve, reject, onPartial: opts.onPartial });
      this.worker!.postMessage(`setoption name MultiPV value ${multipv}`);
      this.worker!.postMessage("ucinewgame");
      this.worker!.postMessage(`position fen ${fen}`);
      if (opts.movetime) {
        this.worker!.postMessage(`go movetime ${opts.movetime}`);
      } else {
        this.worker!.postMessage(`go depth ${depth}`);
      }
      this.pump();
    });
  }

  dispose() {
    this.worker?.terminate();
    this.worker = null;
    this.ready = false;
    this.queue = [];
    this.current = null;
  }
}

function emptyInfo(): EngineInfo {
  return {
    depth: 0,
    multipv: 1,
    scoreCp: null,
    mate: null,
    pv: [],
    nodes: 0,
    nps: 0,
    lines: [],
  };
}

function parseInfo(line: string): EngineInfo {
  const info = emptyInfo();
  const depth = line.match(/\bdepth (\d+)/);
  if (depth) info.depth = Number(depth[1]);
  const mpv = line.match(/\bmultipv (\d+)/);
  if (mpv) info.multipv = Number(mpv[1]);
  const mate = line.match(/\bscore mate (-?\d+)/);
  if (mate) info.mate = Number(mate[1]);
  const cp = line.match(/\bscore cp (-?\d+)/);
  if (cp) info.scoreCp = Number(cp[1]);
  const nodes = line.match(/\bnodes (\d+)/);
  if (nodes) info.nodes = Number(nodes[1]);
  const nps = line.match(/\bnps (\d+)/);
  if (nps) info.nps = Number(nps[1]);
  const pvIdx = line.indexOf(" pv ");
  if (pvIdx >= 0) {
    info.pv = line
      .slice(pvIdx + 4)
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  }
  return info;
}

function mergeInfo(a: EngineInfo, b: EngineInfo): EngineInfo {
  return {
    depth: Math.max(a.depth, b.depth),
    multipv: b.multipv || a.multipv,
    scoreCp: b.scoreCp ?? a.scoreCp,
    mate: b.mate ?? a.mate,
    pv: b.pv.length ? b.pv : a.pv,
    nodes: Math.max(a.nodes, b.nodes),
    nps: Math.max(a.nps, b.nps),
    lines: b.lines.length ? b.lines : a.lines,
  };
}

/** Singleton for browser */
let singleton: StockfishClient | null = null;

export function getStockfish(): StockfishClient {
  if (!singleton) singleton = new StockfishClient();
  return singleton;
}

export function formatEngineEval(scoreCp: number | null, mate: number | null, whiteToMove = true): string {
  if (mate != null) {
    // mate is from side to move in UCI; convert to white POV display when needed
    const m = whiteToMove ? mate : -mate;
    return m > 0 ? `M${m}` : `-M${Math.abs(m)}`;
  }
  if (scoreCp == null) return "0.0";
  const cp = whiteToMove ? scoreCp : -scoreCp;
  const p = (cp / 100).toFixed(2);
  return cp >= 0 ? `+${p}` : p;
}

/** Convert UCI score (side-to-move) to white POV cp */
export function toWhiteCp(scoreCp: number | null, mate: number | null, sideToMove: "w" | "b"): number {
  if (mate != null) {
    const sign = mate > 0 ? 1 : -1;
    const big = sign * (100000 - Math.abs(mate) * 100);
    return sideToMove === "w" ? big : -big;
  }
  const cp = scoreCp ?? 0;
  return sideToMove === "w" ? cp : -cp;
}
