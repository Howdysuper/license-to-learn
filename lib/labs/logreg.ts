// lib/labs/logreg.ts: logistic regression in plain TypeScript (used by Lesson 1.2 and the Bias Garage).
// It learns one weight per feature plus a bias by gradient descent: guess a probability, measure the error, adjust.

export type Model = { w: number[]; b: number };

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export function predictProb(m: Model, x: number[]): number {
  let z = m.b;
  for (let i = 0; i < x.length; i++) z += m.w[i] * x[i];
  return sigmoid(z);
}

/** Train with full-batch gradient descent. Deterministic: same data in, same model out. */
export function train(X: number[][], y: number[], opts: { epochs?: number; lr?: number; l2?: number } = {}): Model {
  const { epochs = 400, lr = 0.5, l2 = 0.001 } = opts;
  const d = X[0]?.length ?? 0;
  const m: Model = { w: new Array(d).fill(0), b: 0 };
  const n = X.length;
  for (let e = 0; e < epochs; e++) {
    const gw = new Array(d).fill(0);
    let gb = 0;
    for (let i = 0; i < n; i++) {
      const err = predictProb(m, X[i]) - y[i];
      for (let j = 0; j < d; j++) gw[j] += err * X[i][j];
      gb += err;
    }
    for (let j = 0; j < d; j++) m.w[j] -= lr * (gw[j] / n + l2 * m.w[j]);
    m.b -= lr * (gb / n);
  }
  return m;
}

export function accuracy(m: Model, X: number[][], y: number[], threshold = 0.5): number {
  if (!X.length) return 0;
  let ok = 0;
  for (let i = 0; i < X.length; i++) if ((predictProb(m, X[i]) >= threshold ? 1 : 0) === y[i]) ok++;
  return ok / X.length;
}

/** Average loss (log loss) used by tests to confirm training actually reduces error. */
export function logLoss(m: Model, X: number[][], y: number[]): number {
  let s = 0;
  for (let i = 0; i < X.length; i++) {
    const p = Math.min(1 - 1e-9, Math.max(1e-9, predictProb(m, X[i])));
    s += -(y[i] * Math.log(p) + (1 - y[i]) * Math.log(1 - p));
  }
  return s / X.length;
}
