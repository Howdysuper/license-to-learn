// lib/labs/shapes.ts: draws the built-in sample images for Lab L1 (no camera needed, nothing copyrighted).
// Each sample is a circle, triangle or square with random size, position, rotation, color and background,
// so the model must learn shape, not color. "Narrow" mode removes the variety to show how models overfit.
import { seeded } from "./ngram";

export const SHAPE_CLASSES = ["Circle", "Triangle", "Square"] as const;
const FILLS = ["#c8102e", "#1e5aa8", "#0b6e4f", "#1c1f26", "#8a4fff", "#e07b00"];
const BGS = ["#f7f5f0", "#efebe2", "#e4ecf7", "#fff3d1", "#e2efe9", "#f2e6ea"];

export function drawShape(ctx: CanvasRenderingContext2D, cls: number, rand: () => number, narrow = false) {
  const S = ctx.canvas.width;
  ctx.fillStyle = narrow ? BGS[0] : BGS[Math.floor(rand() * BGS.length)];
  ctx.fillRect(0, 0, S, S);
  // light noise speckles so no two images are identical
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(0,0,0,${rand() * 0.06})`;
    ctx.fillRect(rand() * S, rand() * S, 2, 2);
  }
  const size = narrow ? S * 0.32 : S * (0.18 + rand() * 0.22);
  const cx = narrow ? S / 2 : S * (0.3 + rand() * 0.4);
  const cy = narrow ? S / 2 : S * (0.3 + rand() * 0.4);
  const rot = narrow ? 0 : rand() * Math.PI * 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = narrow ? FILLS[0] : FILLS[Math.floor(rand() * FILLS.length)];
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

export function makeSampleCanvas(cls: number, seed: number, narrow = false, size = 224): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  drawShape(c.getContext("2d")!, cls, seeded(seed), narrow);
  return c;
}

/** Fallback features when MobileNet can't load: a downsampled grayscale image plus a coarse edge map. */
export function pixelFeatures(src: HTMLCanvasElement | HTMLVideoElement, n = 24): number[] {
  const c = document.createElement("canvas");
  c.width = n;
  c.height = n;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(src, 0, 0, n, n);
  const d = ctx.getImageData(0, 0, n, n).data;
  const g: number[] = [];
  for (let i = 0; i < d.length; i += 4) g.push((d[i] + d[i + 1] + d[i + 2]) / 765);
  const mean = g.reduce((s, x) => s + x, 0) / g.length;
  const centered = g.map((x) => x - mean);
  const edges: number[] = [];
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) edges.push(Math.abs(g[y * n + x] - g[y * n + x + 1]) + Math.abs(g[y * n + x] - g[(y + 1) * n + x]));
  return [...centered, ...edges];
}
