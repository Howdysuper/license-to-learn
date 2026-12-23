// lib/labs/knn.ts: k-nearest-neighbor classifier for Lab L1 (Teach a Machine).
// Each example is a list of numbers (an embedding). To classify a new one, find the k most similar examples
// (cosine similarity) and let them vote. "Training" is just remembering examples, which is why it is instant.

export type Example = { vec: Float32Array | number[]; label: number };

function norm(v: ArrayLike<number>) {
  let s = 0;
  for (let i = 0; i < v.length; i++) s += v[i] * v[i];
  return Math.sqrt(s) || 1;
}

export function cosine(a: ArrayLike<number>, b: ArrayLike<number>) {
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return dot / (norm(a) * norm(b));
}

/** Returns a confidence per class (share of the k votes, weighted by similarity). */
export function knnPredict(examples: Example[], vec: ArrayLike<number>, classes: number, k = 3): number[] {
  const scores = new Array(classes).fill(0);
  if (!examples.length) return scores;
  const nearest = examples
    .map((e) => ({ label: e.label, sim: cosine(e.vec, vec) }))
    .sort((a, b) => b.sim - a.sim)
    .slice(0, Math.min(k, examples.length));
  let total = 0;
  for (const n of nearest) {
    const w = Math.max(0.0001, n.sim);
    scores[n.label] += w;
    total += w;
  }
  return scores.map((s) => s / total);
}

export const argmax = (xs: number[]) => xs.reduce((best, x, i) => (x > xs[best] ? i : best), 0);
