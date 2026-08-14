/**
 * Client-side board photo / screenshot → FEN.
 * Finds an 8×8 region, then template-matches Aether piece SVGs.
 * User can always correct the guess before review.
 */

export type PieceCode = "wp" | "wn" | "wb" | "wr" | "wq" | "wk" | "bp" | "bn" | "bb" | "br" | "bq" | "bk" | "";

const PIECE_URLS: Record<Exclude<PieceCode, "">, string> = {
  wp: "/pieces/cburnett/wP.svg",
  wn: "/pieces/cburnett/wN.svg",
  wb: "/pieces/cburnett/wB.svg",
  wr: "/pieces/cburnett/wR.svg",
  wq: "/pieces/cburnett/wQ.svg",
  wk: "/pieces/cburnett/wK.svg",
  bp: "/pieces/cburnett/bP.svg",
  bn: "/pieces/cburnett/bN.svg",
  bb: "/pieces/cburnett/bB.svg",
  br: "/pieces/cburnett/bR.svg",
  bq: "/pieces/cburnett/bQ.svg",
  bk: "/pieces/cburnett/bK.svg",
};

export interface DetectResult {
  fen: string;
  grid: PieceCode[][];
  confidence: number;
  note: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = src;
  });
}

async function loadTemplates(size: number) {
  const map = new Map<Exclude<PieceCode, "">, Float32Array>();
  await Promise.all(
    (Object.keys(PIECE_URLS) as Exclude<PieceCode, "">[]).map(async (key) => {
      const img = await loadImage(PIECE_URLS[key]);
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, 2, 2, size - 4, size - 4);
      const data = ctx.getImageData(0, 0, size, size).data;
      const g = new Float32Array(size * size);
      for (let i = 0; i < size * size; i++) {
        const a = data[i * 4 + 3] / 255;
        const lum = (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3 / 255;
        // Alpha as occupancy, luminance as identity
        g[i] = a * (0.35 + lum * 0.65);
      }
      map.set(key, g);
    }),
  );
  return map;
}

function grayAt(data: Uint8ClampedArray, w: number, x: number, y: number) {
  const i = (y * w + x) * 4;
  return (data[i] + data[i + 1] + data[i + 2]) / 3;
}

/** Score how checkerboard-like an 8×8 partition is */
function checkerScore(
  data: Uint8ClampedArray,
  w: number,
  x0: number,
  y0: number,
  cell: number,
) {
  let score = 0;
  const samples: number[] = [];
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const cx = Math.floor(x0 + (f + 0.5) * cell);
      const cy = Math.floor(y0 + (r + 0.5) * cell);
      if (cx < 0 || cy < 0 || cx >= w) return 0;
      samples.push(grayAt(data, w, cx, cy));
    }
  }
  for (let i = 0; i < 64; i++) {
    const r = Math.floor(i / 8);
    const f = i % 8;
    const expectedLight = (r + f) % 2 === 0;
    const neigh = samples[(r * 8 + ((f + 1) % 8)) % 64];
    const diff = samples[i] - neigh;
    if (expectedLight && diff > 8) score += 1;
    if (!expectedLight && diff < -8) score += 1;
  }
  return score;
}

function findBoard(
  data: Uint8ClampedArray,
  w: number,
  h: number,
): { x: number; y: number; cell: number } {
  const minSide = Math.min(w, h);
  let best = { x: 0, y: 0, cell: Math.floor(minSide / 8), score: -1 };
  const sizes = [minSide, minSide * 0.92, minSide * 0.84, minSide * 0.76];
  for (const side of sizes) {
    const cell = Math.floor(side / 8);
    if (cell < 12) continue;
    const maxX = w - cell * 8;
    const maxY = h - cell * 8;
    const step = Math.max(6, Math.floor(cell / 2));
    for (let y = 0; y <= maxY; y += step) {
      for (let x = 0; x <= maxX; x += step) {
        const s = checkerScore(data, w, x, y, cell);
        if (s > best.score) best = { x, y, cell, score: s };
      }
    }
  }
  return best;
}

function classifySquare(
  crop: Float32Array,
  templates: Map<Exclude<PieceCode, "">, Float32Array>,
  emptyVar: number,
): { code: PieceCode; score: number } {
  // Empty: low occupancy (few dark/saturated pixels)
  const n = crop.length;
  let mean = 0;
  let occ = 0;
  for (let i = 0; i < n; i++) {
    mean += crop[i];
    if (crop[i] > 0.18 && crop[i] < 0.92) occ += 1;
  }
  mean /= n;
  let v = 0;
  for (let i = 0; i < n; i++) v += (crop[i] - mean) ** 2;
  v /= n;
  if (v < emptyVar * 0.55 && occ / n < 0.12) {
    return { code: "", score: 0.9 };
  }

  let best: PieceCode = "";
  let bestScore = Infinity;
  for (const [code, tmpl] of templates) {
    let err = 0;
    for (let i = 0; i < n; i++) {
      const d = crop[i] - tmpl[i];
      err += d * d;
    }
    if (err < bestScore) {
      bestScore = err;
      best = code;
    }
  }
  const norm = bestScore / n;
  if (norm > 0.085) return { code: "", score: 0.4 };
  return { code: best, score: Math.max(0.2, 1 - norm * 8) };
}

function gridToFen(grid: PieceCode[][], stm: "w" | "b" = "w"): string {
  const map: Record<string, string> = {
    wp: "P",
    wn: "N",
    wb: "B",
    wr: "R",
    wq: "Q",
    wk: "K",
    bp: "p",
    bn: "n",
    bb: "b",
    br: "r",
    bq: "q",
    bk: "k",
  };
  const ranks: string[] = [];
  for (let r = 0; r < 8; r++) {
    let empty = 0;
    let row = "";
    for (let f = 0; f < 8; f++) {
      const p = grid[r][f];
      if (!p) {
        empty += 1;
      } else {
        if (empty) {
          row += String(empty);
          empty = 0;
        }
        row += map[p] || "";
      }
    }
    if (empty) row += String(empty);
    ranks.push(row);
  }
  return `${ranks.join("/")} ${stm} - - 0 1`;
}

export function fenToPgn(fen: string, white = "Photo", black = "Unknown"): string {
  return `[Event "Aether Photo Import"]
[Site "Aether"]
[White "${white}"]
[Black "${black}"]
[Result "*"]
[FEN "${fen}"]
[SetUp "1"]

*
`;
}

export async function detectBoardFromImage(file: File): Promise<DetectResult> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const max = 720;
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const w = Math.max(64, Math.round(img.width * scale));
    const h = Math.max(64, Math.round(img.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);
    const board = findBoard(data, w, h);
    const cell = board.cell;
    const tmplSize = 24;
    const templates = await loadTemplates(tmplSize);

    // Empty-square variance from corner-ish cells
    let emptyVar = 0.02;
    {
      const samples: number[] = [];
      for (const [r, f] of [
        [0, 1],
        [0, 3],
        [7, 2],
        [7, 4],
      ] as [number, number][]) {
        const crop = sampleCell(ctx, board.x, board.y, cell, r, f, tmplSize);
        const mean = crop.reduce((a, b) => a + b, 0) / crop.length;
        let v = 0;
        for (const x of crop) v += (x - mean) ** 2;
        samples.push(v / crop.length);
      }
      emptyVar = samples.reduce((a, b) => a + b, 0) / samples.length || 0.02;
    }

    const grid: PieceCode[][] = [];
    let confSum = 0;
    let pieces = 0;
    for (let r = 0; r < 8; r++) {
      const row: PieceCode[] = [];
      for (let f = 0; f < 8; f++) {
        const crop = sampleCell(ctx, board.x, board.y, cell, r, f, tmplSize);
        const { code, score } = classifySquare(crop, templates, emptyVar);
        row.push(code);
        confSum += score;
        if (code) pieces += 1;
      }
      grid.push(row);
    }

    const kings = grid.flat().filter((p) => p === "wk" || p === "bk").length;
    const fen = gridToFen(grid, "w");
    const confidence = Math.round((confSum / 64) * 100);
    let note = `Detected ${pieces} pieces · ${confidence}% match`;
    if (kings < 2) note += " · check kings (photo may need a tap-to-fix)";
    if (pieces < 4) note += " · low piece count — try a tighter crop of the board";

    return { fen, grid, confidence, note };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function sampleCell(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cell: number,
  r: number,
  f: number,
  size: number,
): Float32Array {
  const pad = cell * 0.14;
  const sx = x0 + f * cell + pad;
  const sy = y0 + r * cell + pad;
  const sw = cell - pad * 2;
  const tmp = document.createElement("canvas");
  tmp.width = size;
  tmp.height = size;
  const tctx = tmp.getContext("2d", { willReadFrequently: true })!;
  tctx.drawImage(ctx.canvas, sx, sy, sw, sw, 0, 0, size, size);
  const data = tctx.getImageData(0, 0, size, size).data;
  const g = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    const a = data[i * 4 + 3] / 255;
    const lum = (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3 / 255;
    g[i] = a * lum;
  }
  return g;
}

export function emptyGrid(): PieceCode[][] {
  return Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => "" as PieceCode));
}

export function fenFromGrid(grid: PieceCode[][], stm: "w" | "b"): string {
  return gridToFen(grid, stm);
}
