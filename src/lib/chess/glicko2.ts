/**
 * Lightweight Glicko-2 for two-player rated games.
 * Based on Mark Glickman Glicko-2 system (simplified single-game step).
 */

export interface GlickoPlayer {
  rating: number;
  rd: number;
  vol: number;
}

const TAU = 0.5;
const EPSILON = 1e-6;

function g(phi: number) {
  return 1 / Math.sqrt(1 + (3 * phi * phi) / (Math.PI * Math.PI));
}

function E(mu: number, muJ: number, phiJ: number) {
  return 1 / (1 + Math.exp(-g(phiJ) * (mu - muJ)));
}

/** Convert Glicko-1 style rating/rd to Glicko-2 scale */
function toMu(rating: number) {
  return (rating - 1500) / 173.7178;
}
function toPhi(rd: number) {
  return rd / 173.7178;
}
function fromMu(mu: number) {
  return mu * 173.7178 + 1500;
}
function fromPhi(phi: number) {
  return phi * 173.7178;
}

/**
 * Update player A against opponent B.
 * score: 1 win, 0 loss, 0.5 draw (from A's perspective)
 */
export function updateGlicko2(
  a: GlickoPlayer,
  b: GlickoPlayer,
  score: number,
): GlickoPlayer {
  let mu = toMu(a.rating);
  let phi = toPhi(Math.max(30, a.rd));
  let sigma = a.vol || 0.06;
  const muJ = toMu(b.rating);
  const phiJ = toPhi(Math.max(30, b.rd));

  const gJ = g(phiJ);
  const eJ = E(mu, muJ, phiJ);
  const v = 1 / (gJ * gJ * eJ * (1 - eJ));
  const delta = v * gJ * (score - eJ);

  // volatility iteration (Illinois algorithm simplified)
  const aLog = Math.log(sigma * sigma);
  const f = (x: number) => {
    const ex = Math.exp(x);
    const num1 = ex * (delta * delta - phi * phi - v - ex);
    const den1 = 2 * Math.pow(phi * phi + v + ex, 2);
    return num1 / den1 - (x - aLog) / (TAU * TAU);
  };

  let A = aLog;
  let B: number;
  if (delta * delta > phi * phi + v) {
    B = Math.log(delta * delta - phi * phi - v);
  } else {
    let k = 1;
    B = aLog - k * TAU;
    while (f(B) < 0 && k < 10) {
      k++;
      B = aLog - k * TAU;
    }
  }

  let fA = f(A);
  let fB = f(B);
  for (let i = 0; i < 40 && Math.abs(B - A) > EPSILON; i++) {
    const C = A + ((A - B) * fA) / (fB - fA);
    const fC = f(C);
    if (fC * fB < 0) {
      A = B;
      fA = fB;
    } else {
      fA /= 2;
    }
    B = C;
    fB = fC;
  }

  sigma = Math.exp(A / 2);
  const phiStar = Math.sqrt(phi * phi + sigma * sigma);
  phi = 1 / Math.sqrt(1 / (phiStar * phiStar) + 1 / v);
  mu = mu + phi * phi * gJ * (score - eJ);

  return {
    rating: Math.round(Math.max(100, Math.min(3200, fromMu(mu)))),
    rd: Math.round(Math.max(30, Math.min(350, fromPhi(phi)))),
    vol: Math.max(0.02, Math.min(0.1, sigma)),
  };
}

/** Update both players after a game */
export function applyGlicko2(
  white: GlickoPlayer,
  black: GlickoPlayer,
  scoreWhite: 0 | 0.5 | 1,
) {
  const a = updateGlicko2(white, black, scoreWhite);
  const b = updateGlicko2(black, white, (1 - scoreWhite) as 0 | 0.5 | 1);
  return { a, b };
}
