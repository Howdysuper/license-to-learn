// lib/labs/shapes.ts: draws the built-in sample images for Lab L1 (no camera needed, nothing copyrighted).
// Each sample is a circle, triangle or square with random size, position, rotation, color and background,
// so the model must learn shape, not color.
import { seeded } from "./ngram";

export const SHAPE_CLASSES = ["Circle", "Triangle", "Square"] as const;
const FILLS = ["#c8102e", "#1e5aa8", "#0b6e4f", "#1c1f26", "#8a4fff", "#e07b00"];
const BGS = ["#f7f5f0", "#efebe2", "#e4ecf7", "#fff3d1", "#e2efe9", "#f2e6ea"];

export function drawShape(ctx: CanvasRenderingContext2D, cls: number, rand: () => number) {
  const S = ctx.canvas.width;
  ctx.fillStyle = BGS[Math.floor(rand() * BGS.length)];
  ctx.fillRect(0, 0, S, S);
  // light noise speckles so no two images are identical
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(0,0,0,${rand() * 0.06})`;
    ctx.fillRect(rand() * S, rand() * S, 2, 2);
  }
  const size = S * (0.18 + rand() * 0.22);
  const cx = S * (0.3 + rand() * 0.4);
  const cy = S * (0.3 + rand() * 0.4);
  const rot = rand() * Math.PI * 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = FILLS[Math.floor(rand() * FILLS.length)];
  ctx.beginPath();
  if (cls === 0) ctx.arc(0, 0, size, 0, Math.PI * 2);
  else if (cls === 1) {
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.95, size * 0.75);
    ctx.lineTo(-size * 0.95, size * 0.75);
    ctx.closePath();
  } else ctx.rect(-size * 0.85, -size * 0.85, size * 1.7, size * 1.7);
  ctx.fill();
  ctx.restore();
}

export function makeSampleCanvas(cls: number, seed: number, size = 224): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  drawShape(c.getContext("2d")!, cls, seeded(seed));
  return c;
}

const ANGLES = 48;

/**
 * Features for the simple backup model, from raw RGBA pixels. It finds the drawn shape, measures how far the edge is
 * from the center all the way around, and records how that distance repeats: about never for a circle, 3 times for
 * a triangle, 4 for a square. Size, position, color and rotation cancel out.
 */
export function outlineFeatures(d: ArrayLike<number>, w: number, h: number): number[] {
  const bg = [0, 1, 2].map((k) => (d[k] + d[(w - 1) * 4 + k] + d[(h - 1) * w * 4 + k] + d[(h * w - 1) * 4 + k]) / 4);
  const inside = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return false;
    const i = (y * w + x) * 4;
    return Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 90;
  };
  let n = 0, sx = 0, sy = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y)) { n++; sx += x; sy += y; }
  if (n < 30) return [1, 0, 0, 0, 0, 0, 0];
  const cx = sx / n;
  const cy = sy / n;
  const radius = Array.from({ length: ANGLES }, (_, a) => {
    const t = (a / ANGLES) * Math.PI * 2;
    let r = 0;
    while (inside(Math.round(cx + Math.cos(t) * r), Math.round(cy + Math.sin(t) * r))) r += 0.5;
    return r;
  });
  const mean = radius.reduce((s, r) => s + r, 0) / ANGLES || 1;
  const repeats = [2, 3, 4, 5, 6, 8].map((k) => {
    let re = 0, im = 0;
    radius.forEach((r, a) => {
      const t = (a / ANGLES) * Math.PI * 2 * k;
      re += (r / mean - 1) * Math.cos(t);
      im += (r / mean - 1) * Math.sin(t);
    });
    return (Math.hypot(re, im) * 2) / ANGLES;
  });
  return [0.08, ...repeats];
}

export function pixelFeatures(src: HTMLCanvasElement | HTMLVideoElement, n = 96): number[] {
  const c = document.createElement("canvas");
  c.width = n;
  c.height = n;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(src, 0, 0, n, n);
  return outlineFeatures(ctx.getImageData(0, 0, n, n).data, n, n);
}
