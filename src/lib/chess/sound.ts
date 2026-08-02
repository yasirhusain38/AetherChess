"use client";

let ctx: AudioContext | null = null;
let unlocked = false;

function getCtx() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  return ctx;
}

/** Call once on first user gesture so browsers allow audio */
export function unlockAudio() {
  if (typeof window === "undefined" || unlocked) return;
  try {
    const c = getCtx();
    if (!c) return;
    void c.resume();
    // silent tick
    const g = c.createGain();
    g.gain.value = 0.0001;
    const o = c.createOscillator();
    o.connect(g);
    g.connect(c.destination);
    o.start();
    o.stop(c.currentTime + 0.01);
    unlocked = true;
  } catch {
    /* */
  }
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  gain = 0.05,
  delay = 0,
) {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.connect(g);
  g.connect(c.destination);
  const now = c.currentTime + delay;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(gain, now + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Soft noise burst for board "thud" */
function thud(gain = 0.04, duration = 0.05) {
  const c = getCtx();
  if (!c) return;
  const n = c.sampleRate * duration;
  const buf = c.createBuffer(1, n, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5);
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = 900;
  g.gain.value = gain;
  src.connect(f);
  f.connect(g);
  g.connect(c.destination);
  src.start();
}

export type SoundEvent =
  | "move"
  | "capture"
  | "check"
  | "castle"
  | "gameEnd"
  | "error"
  | "success"
  | "promote";

export function playSound(event: SoundEvent, enabled = true) {
  if (!enabled || typeof window === "undefined") return;
  try {
    unlockAudio();
    void getCtx()?.resume();
    switch (event) {
      case "move":
        thud(0.035, 0.04);
        tone(420, 0.045, "triangle", 0.028);
        break;
      case "capture":
        thud(0.07, 0.07);
        tone(180, 0.09, "square", 0.035);
        tone(120, 0.11, "triangle", 0.03, 0.02);
        break;
      case "check":
        tone(540, 0.06, "sine", 0.04);
        tone(720, 0.1, "sine", 0.035, 0.05);
        break;
      case "castle":
        thud(0.03, 0.04);
        tone(300, 0.05, "triangle", 0.03);
        tone(440, 0.07, "triangle", 0.028, 0.04);
        break;
      case "promote":
        tone(523, 0.06, "sine", 0.035);
        tone(659, 0.08, "sine", 0.03, 0.05);
        tone(784, 0.1, "sine", 0.028, 0.1);
        break;
      case "gameEnd":
        tone(440, 0.1, "sine", 0.04);
        tone(554, 0.12, "sine", 0.035, 0.08);
        tone(659, 0.18, "sine", 0.03, 0.16);
        break;
      case "error":
        tone(150, 0.12, "sawtooth", 0.03);
        tone(110, 0.1, "square", 0.02, 0.04);
        break;
      case "success":
        tone(523, 0.08, "sine", 0.035);
        tone(659, 0.12, "sine", 0.03, 0.06);
        break;
    }
  } catch {
    // autoplay policy
  }
}

export function soundFromSan(san: string, enabled = true) {
  if (!enabled) return;
  if (san.includes("=") || san.includes("8=Q") || san.includes("1=Q")) {
    playSound("promote", enabled);
    if (san.includes("x")) playSound("capture", enabled);
    else if (san.includes("+") || san.includes("#")) playSound("check", enabled);
    return;
  }
  if (san.includes("x")) {
    playSound("capture", enabled);
    if (san.includes("+") || san.includes("#")) {
      window.setTimeout(() => playSound("check", enabled), 40);
    }
    return;
  }
  if (san.includes("O-O")) {
    playSound("castle", enabled);
    return;
  }
  if (san.includes("+") || san.includes("#")) {
    playSound("check", enabled);
    return;
  }
  playSound("move", enabled);
}
