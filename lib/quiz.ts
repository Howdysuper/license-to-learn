// lib/quiz.ts: shuffles a question's choices while keeping the score tied to the answer, not its position.
import { useMemo, useSyncExternalStore } from "react";
import type { Question } from "@/content/types";

/** Fisher-Yates shuffle. Tests pass a seeded `rand`. */
export function shuffle<T>(arr: readonly T[], rand: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function shuffledOptions<Q extends Question>(q: Q, rand: () => number = Math.random): Q {
  const order = shuffle(q.options.map((_, i) => i), rand);
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

const never = () => () => {};
let salt = 0;
const clientSalt = () => (salt ||= 1 + Math.floor(Math.random() * 1e9));

/** A small seeded generator, so one page load keeps one order while the reader answers. */
function mix(seed: number, text: string): () => number {
  let h = seed ^ 0x9e3779b9;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Choices in a new order on every page load, and again whenever `round` changes.
 * The prerendered page shows the source order until React takes over.
 */
export function useShuffledQuestion(q: Question, round = 0): Question {
  const s = useSyncExternalStore(never, clientSalt, () => 0);
  return useMemo(() => (s === 0 ? q : shuffledOptions(q, mix(s + round, q.id))), [q, s, round]);
}
