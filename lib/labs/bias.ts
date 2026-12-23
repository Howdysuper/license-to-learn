// lib/labs/bias.ts: the synthetic "scholarship screener" for the Bias Garage (Lab L6 and Lesson 3.3).
// Every applicant is made up. Past decisions favored zip zone A, which mostly belongs to Group 1, so a model
// trained on those decisions learns the unfairness, even though "group" is never one of its inputs.
import { accuracy, predictProb, train } from "./logreg";
import { seeded } from "./ngram";

export type Applicant = { group: 1 | 2; zoneA: boolean; gpa: number; essay: number; merit: number; past: 0 | 1; fair: 0 | 1 };

function makeApplicant(rand: () => number, group: 1 | 2): Applicant {
  const zoneA = group === 1 ? rand() < 0.85 : rand() < 0.15;
  const gpa = 2 + rand() * 2;
  const essay = 3 + rand() * 7;
  const merit = 0.6 * ((gpa - 2) / 2) + 0.4 * ((essay - 3) / 7);
  const noise = (rand() - 0.5) * 0.1;
  const past = merit + (zoneA ? 0.15 : -0.15) + noise > 0.55 ? 1 : 0; // biased history
  const fair = merit + noise > 0.55 ? 1 : 0; // what a careful human review would decide
  return { group, zoneA, gpa, essay, merit, past, fair };
}

export function makeSet(n: number, shareGroup2: number, seed: number): Applicant[] {
  const rand = seeded(seed);
  return Array.from({ length: n }, () => makeApplicant(rand, rand() < shareGroup2 ? 2 : 1));
}

export type BiasSettings = { useZip: boolean; shareGroup2: number; fairLabels: boolean };

const features = (a: Applicant, useZip: boolean) => (useZip ? [(a.gpa - 2) / 2, (a.essay - 3) / 7, a.zoneA ? 1 : 0] : [(a.gpa - 2) / 2, (a.essay - 3) / 7]);

const TEST = makeSet(2000, 0.5, 4242);

export function runBiasLab(s: BiasSettings) {
  const trainSet = makeSet(600, s.shareGroup2, 1234);
  const X = trainSet.map((a) => features(a, s.useZip));
  const y = trainSet.map((a) => (s.fairLabels ? a.fair : a.past));
  const model = train(X, y, { epochs: 500, lr: 2 });
  const rate = (g: 1 | 2) => {
    const grp = TEST.filter((a) => a.group === g);
    return grp.filter((a) => predictProb(model, features(a, s.useZip)) >= 0.5).length / grp.length;
  };
  const r1 = rate(1);
  const r2 = rate(2);
  const Xt = TEST.map((a) => features(a, s.useZip));
  return {
    rate1: Math.round(r1 * 100),
    rate2: Math.round(r2 * 100),
    gap: Math.round(Math.abs(r1 - r2) * 100),
    accPast: Math.round(accuracy(model, Xt, TEST.map((a) => a.past)) * 100),
    accFair: Math.round(accuracy(model, Xt, TEST.map((a) => a.fair)) * 100),
    zipWeight: s.useZip ? model.w[2] : 0,
    trainGroup2: Math.round((trainSet.filter((a) => a.group === 2).length / trainSet.length) * 100),
  };
}
