// components/world/mood.ts: the time of day. One number runs from 0 (dawn) to 1 (night), and every color and light in the
// 3D world is looked up from it here. No drawing in this file, so a test can check it.
export type Mood = {
  /** Sky from straight up to the horizon, then the glow around the sun. */ top: number[]; mid: number[]; low: number[]; glow: number[];
  /** Sunlight (or moonlight): color, strength, height and direction in degrees. */ sun: number[]; power: number; up: number; around: number;
  /** Soft light from the whole sky, and light bouncing off the ground. */ soft: number[]; bounce: number[]; fill: number;
  /** Haze. */ haze: number[]; near: number; far: number;
  /** 0 to 1: stars, and lamps, windows and headlights. */ stars: number; lamps: number; exposure: number;
};
const hex = (s: string) => [0, 2, 4].map((i) => (parseInt(s.slice(1 + i, 3 + i), 16) / 255) ** 2.2);

const KEYS: [number, Mood][] = [
  [0, { top: hex("#23417e"), mid: hex("#6f8fc4"), low: hex("#ffc49a"), glow: hex("#ff9a55"), sun: hex("#ffc58c"), power: 4.2, up: 17, around: 84, soft: hex("#a9c2ee"), bounce: hex("#8a7a5a"), fill: 1.3, haze: hex("#e8bfa6"), near: 110, far: 1000, stars: 0, lamps: 0.35, exposure: 1 }],
  [0.26, { top: hex("#2a68bd"), mid: hex("#79b2ea"), low: hex("#dcecf6"), glow: hex("#fff0d2"), sun: hex("#fff0d6"), power: 4.3, up: 40, around: 48, soft: hex("#b9d6fa"), bounce: hex("#8f8a62"), fill: 1.2, haze: hex("#cfe0ee"), near: 150, far: 1300, stars: 0, lamps: 0, exposure: 0.95 }],
  [0.54, { top: hex("#2f62ad"), mid: hex("#8fb6df"), low: hex("#f8e0b8"), glow: hex("#ffd48a"), sun: hex("#ffdda6"), power: 4.2, up: 27, around: 118, soft: hex("#b4cdf0"), bounce: hex("#93804f"), fill: 1.1, haze: hex("#ead9bd"), near: 130, far: 1100, stars: 0, lamps: 0, exposure: 0.98 }],
  [0.74, { top: hex("#2a3a78"), mid: hex("#a06f9a"), low: hex("#ff9a5c"), glow: hex("#ff6b35"), sun: hex("#ff9d5c"), power: 3.3, up: 9, around: 128, soft: hex("#9c9ed6"), bounce: hex("#7a5a4c"), fill: 1.05, haze: hex("#d99a80"), near: 100, far: 900, stars: 0, lamps: 0.55, exposure: 1.02 }],
  [0.88, { top: hex("#0d1636"), mid: hex("#26386f"), low: hex("#7a5b8a"), glow: hex("#c4623f"), sun: hex("#8ea6e0"), power: 0.75, up: 34, around: 140, soft: hex("#5a70b0"), bounce: hex("#2c2c3c"), fill: 0.75, haze: hex("#3b3f66"), near: 70, far: 620, stars: 0.7, lamps: 1, exposure: 1.12 }],
  [1, { top: hex("#060a18"), mid: hex("#101b3a"), low: hex("#22335c"), glow: hex("#2a3c68"), sun: hex("#9db4ea"), power: 0.7, up: 42, around: 140, soft: hex("#4a60a0"), bounce: hex("#1c2030"), fill: 0.6, haze: hex("#18223f"), near: 50, far: 480, stars: 1, lamps: 1, exposure: 1.2 }],
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Everything about the light at time t, blended between the two nearest looks. */
export function moodAt(t: number): Mood {
  const x = Math.min(1, Math.max(0, t));
  const i = Math.max(0, Math.min(KEYS.length - 2, KEYS.findIndex(([at], k) => k > 0 && x <= at) - 1));
  const [from, a] = KEYS[i], [to, b] = KEYS[i + 1];
  const u = (x - from) / (to - from), s = u * u * (3 - 2 * u);
  return Object.fromEntries((Object.keys(a) as (keyof Mood)[]).map((k) => {
    const p = a[k], q = b[k];
    return [k, Array.isArray(p) ? p.map((v, n) => mix(v, (q as number[])[n], s)) : mix(p, q as number, s)];
  })) as Mood;
}
/** The direction the sunlight comes from. The road runs toward -z, and 0 degrees is straight ahead. */
export function sunAt(m: Pick<Mood, "up" | "around">): [number, number, number] {
  const e = (m.up * Math.PI) / 180, a = (m.around * Math.PI) / 180;
  return [-Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)];
}
