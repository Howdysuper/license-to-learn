// lib/labs/digits.ts: the digit recognizer for Lab L2 (Break the Model).
// Training digits are drawn by code (fonts, strokes, tilt, noise), shrunk to 20×20 pixels, and a softmax
// regression (one weight per pixel per digit) is trained in the browser. Simple on purpose, so it's easy to fool.
import { seeded } from "./ngram";

export const SIZE = 20;
const FONTS = ["sans-serif", "serif", "monospace", "Georgia, serif", "Verdana, sans-serif", "Courier New, monospace"];

/** Crop to the ink's bounding box, scale it into a 16×16 box centered in 20×20, return 400 values in 0..1. */
export function normalize(src: HTMLCanvasElement): number[] | null {
  const w = src.width;
  const h = src.height;
  const data = src.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, w, h).data;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const v = 255 - data[(y * w + x) * 4];
      if (v > 60) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  if (maxX < 0) return null;
  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const scale = 16 / Math.max(bw, bh);
  const out = document.createElement("canvas");
  out.width = SIZE;
  out.height = SIZE;
  const ctx = out.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.imageSmoothingEnabled = true;
  const dw = bw * scale;
  const dh = bh * scale;
  ctx.drawImage(src, minX, minY, bw, bh, (SIZE - dw) / 2, (SIZE - dh) / 2, dw, dh);
  const d = ctx.getImageData(0, 0, SIZE, SIZE).data;
  const v: number[] = [];
  for (let i = 0; i < d.length; i += 4) v.push((255 - d[i]) / 255);
  return v;
}

function drawDigit(digit: number, rand: () => number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 64, 64);
  ctx.translate(32, 32);
  ctx.rotate((rand() - 0.5) * 0.45);
  ctx.transform(1, 0, (rand() - 0.5) * 0.4, 1, 0, 0);
  const font = FONTS[Math.floor(rand() * FONTS.length)];
  const size = 34 + rand() * 14;
  ctx.font = `${rand() < 0.5 ? "bold " : ""}${size}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#000";
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 1 + rand() * 4;
  ctx.fillText(String(digit), 0, 2);
  ctx.strokeText(String(digit), 0, 2);
  return c;
}

/** The most a student may change a drawing (share of its ink) and still call it the same digit. */
export const CHANGE_LIMIT = 0.15;

export type Verdict = "same" | "too-much" | "unsure" | "fooled";

/**
 * Did a small change fool the model? The model must have read the original correctly, so claiming a different
 * digit can't win, and the change must be small, so drawing a new digit on top can't win either.
 */
export function judgeChange(digit: number, before: number[], after: number[], changed: number): Verdict {
  const top = (p: number[]) => p.indexOf(Math.max(...p));
  if (top(before) !== digit || top(after) === digit) return "same";
  if (changed > CHANGE_LIMIT) return "too-much";
  return after[top(after)] >= 0.5 ? "fooled" : "unsure";
}

/** Changed pixels as a share of the original drawing's ink. Both are RGBA pixels of the same size. */
export function changedShare(before: ArrayLike<number>, after: ArrayLike<number>): number {
  let ink = 0;
  let diff = 0;
  for (let i = 0; i < before.length; i += 4) {
    if (before[i] < 128) ink++;
    if (before[i] < 128 !== after[i] < 128) diff++;
  }
  return ink ? diff / ink : 1;
}

/** Draws a clean printed digit, for anyone who can't or doesn't want to draw one. */
export function printDigit(ctx: CanvasRenderingContext2D, digit: number) {
  const S = ctx.canvas.width;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = "#000";
  ctx.font = `${S * 0.68}px Verdana, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(digit), S / 2, S / 2 + S * 0.03);
}

export type SoftmaxModel = { W: Float32Array; classes: number; dim: number };

export function softmax(z: number[]) {
  const m = Math.max(...z);
  const e = z.map((x) => Math.exp(x - m));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
}

export function predict(m: SoftmaxModel, x: number[]): number[] {
  const z: number[] = [];
  for (let k = 0; k < m.classes; k++) {
    let s = m.W[k * (m.dim + 1) + m.dim];
    for (let j = 0; j < m.dim; j++) s += m.W[k * (m.dim + 1) + j] * x[j];
    z.push(s);
  }
  return softmax(z);
}

/** Build the synthetic training set and train with stochastic gradient descent. Runs in about a second. */
export async function trainDigits(perDigit = 140, epochs = 12, onProgress?: (p: number) => void): Promise<{ model: SoftmaxModel; acc: number }> {
  const rand = seeded(2027);
  const X: number[][] = [];
  const y: number[] = [];
  for (let n = 0; n < perDigit; n++)
    for (let d = 0; d < 10; d++) {
      const v = normalize(drawDigit(d, rand));
      if (v) { X.push(v); y.push(d); }
    }
  const dim = SIZE * SIZE;
  const m: SoftmaxModel = { W: new Float32Array(10 * (dim + 1)), classes: 10, dim };
  const order = X.map((_, i) => i);
  for (let e = 0; e < epochs; e++) {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const lr = 0.08 / (1 + e * 0.3);
    for (const i of order) {
      const p = predict(m, X[i]);
      for (let k = 0; k < 10; k++) {
        const g = p[k] - (y[i] === k ? 1 : 0);
        const base = k * (dim + 1);
        for (let j = 0; j < dim; j++) m.W[base + j] -= lr * g * X[i][j];
        m.W[base + dim] -= lr * g;
      }
    }
    onProgress?.((e + 1) / epochs);
    await new Promise((r) => setTimeout(r, 0)); // let the page repaint between epochs
  }
  // accuracy on a fresh held-out set
  const testRand = seeded(99);
  let ok = 0, total = 0;
  for (let n = 0; n < 20; n++)
    for (let d = 0; d < 10; d++) {
      const v = normalize(drawDigit(d, testRand));
      if (!v) continue;
      total++;
      const p = predict(m, v);
      if (p.indexOf(Math.max(...p)) === d) ok++;
    }
  return { model: m, acc: ok / total };
}
