// tests/questions.test.ts: proves the questions test knowledge, not test-taking tricks.
// Written after a review showed that pressing B on every Road Test question scored 95%.
import { describe, expect, it } from "vitest";
import { ROAD_TEST, drawRoadTest } from "@/content/roadtest";
import { ALL_LESSONS } from "@/content/lessons";
import { ELECTIVES } from "@/content/electives";
import { shuffledOptions } from "@/lib/quiz";
import { seeded } from "@/lib/labs/ngram";
import { PASS_MARK } from "@/lib/progress/rules";
import type { Question } from "@/content/types";

const LESSON_QS = ALL_LESSONS.flatMap((l) => l.check);
const ELECTIVE_QS = ELECTIVES.flatMap((e) => e.check);
const ALL: Question[] = [...ROAD_TEST, ...LESSON_QS, ...ELECTIVE_QS];
const BANKS: [string, Question[]][] = [["Road Test", ROAD_TEST], ["lessons", LESSON_QS], ["all questions", ALL]];

/** Chance of being right when a student always picks the longest (or shortest) choice. Ties split evenly. */
function trickScore(q: Question, pick: (...n: number[]) => number): number {
  const lengths = q.options.map((o) => o.length);
  const target = pick(...lengths);
  const tied = lengths.map((l, i) => (l === target ? i : -1)).filter((i) => i >= 0);
  return tied.includes(q.answer) ? 1 / tied.length : 0;
}
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

describe("question bank", () => {
  it("has 102 questions with four different choices, unique ids and a reason", () => {
    expect(ALL).toHaveLength(102);
    expect(new Set(ALL.map((q) => q.id)).size).toBe(102);
    for (const q of ALL) {
      expect(new Set(q.options).size, q.id).toBe(4);
      expect(q.answer, q.id).toBeLessThan(4);
      expect(q.why.length, q.id).toBeGreaterThan(20);
    }
  });

  it("gives every lesson question a hint that does not contain the answer", () => {
    for (const q of LESSON_QS) {
      expect(q.hint?.length, q.id).toBeGreaterThan(20);
      expect(q.hint!.toLowerCase(), q.id).not.toContain(q.options[q.answer].toLowerCase().replace(/"/g, ""));
    }
  });

  it.each(BANKS)("%s: each position is correct 20% to 30% of the time", (_, bank) => {
    for (let pos = 0; pos < 4; pos++) {
      const share = bank.filter((q) => q.answer === pos).length / bank.length;
      expect(share, `position ${"ABCD"[pos]}`).toBeGreaterThanOrEqual(0.2);
      expect(share, `position ${"ABCD"[pos]}`).toBeLessThanOrEqual(0.3);
    }
  });

  it.each(BANKS)("%s: always picking the longest or the shortest choice scores under 35%", (_, bank) => {
    expect(mean(bank.map((q) => trickScore(q, Math.max)))).toBeLessThan(0.35);
    expect(mean(bank.map((q) => trickScore(q, Math.min)))).toBeLessThan(0.35);
  });

  it("keeps the four choices within about 20% of each other in length", () => {
    const uneven = ALL.filter((q) => {
      const l = q.options.map((o) => o.length);
      return (Math.max(...l) - Math.min(...l)) / Math.max(...l) > 0.21;
    }).map((q) => q.id);
    expect(uneven).toEqual([]);
  });

  it("asks for a decision or a prediction, not a definition", () => {
    const definitions = ALL.filter((q) => /^what (is|are|does) (an? )?["\w\s]{1,40}( mean)?\?$/i.test(q.prompt) || /stand for|definition/i.test(q.prompt)).map((q) => q.prompt);
    expect(definitions).toEqual([]);
  });

  it("never repeats a lesson question in the Road Test", () => {
    // words that almost any question about AI uses say nothing about whether two questions are the same
    const generic = new Set(["what", "which", "should", "does", "your", "that", "this", "with", "from", "model", "photos", "trained", "most", "likely", "help", "best", "they", "them", "have"]);
    const words = (s: string) => new Set((s.toLowerCase().match(/[a-z']{4,}/g) ?? []).filter((w) => !generic.has(w)));
    for (const rt of ROAD_TEST)
      for (const lq of LESSON_QS) {
        const a = words(rt.prompt);
        const b = words(lq.prompt);
        const shared = [...a].filter((w) => b.has(w)).length;
        expect(shared / Math.min(a.size, b.size), `${rt.id} vs ${lq.id}`).toBeLessThan(0.5);
      }
  });
});

describe("shuffled choices", () => {
  it("moves the choices but keeps the score tied to the answer", () => {
    const rand = seeded(5);
    const seen = new Set<number>();
    for (const q of ALL)
      for (let i = 0; i < 8; i++) {
        const s = shuffledOptions(q, rand);
        expect(s.options[s.answer]).toBe(q.options[q.answer]);
        expect([...s.options].sort()).toEqual([...q.options].sort());
        seen.add(s.answer);
      }
    expect(seen.size).toBe(4);
  });
});

describe("10,000 simulated Road Tests per trick", () => {
  const TRICKS: [string, (q: Question, rand: () => number) => number][] = [
    ["always A", () => 0],
    ["always B", () => 1],
    ["always C", () => 2],
    ["always D", () => 3],
    ["always the longest", (q) => q.options.reduce((b, o, i) => (o.length > q.options[b].length ? i : b), 0)],
    ["always the shortest", (q) => q.options.reduce((b, o, i) => (o.length < q.options[b].length ? i : b), 0)],
    ["random guessing", (_, r) => Math.floor(r() * 4)],
  ];
  it.each(TRICKS)("%s passes less than 1% of the time", (_, pick) => {
    const rand = seeded(2026);
    let passes = 0;
    for (let t = 0; t < 10_000; t++) {
      const test = drawRoadTest(20, 6, rand);
      const right = test.filter((q) => pick(q, rand) === q.answer).length;
      if ((right / test.length) * 100 >= PASS_MARK) passes++;
    }
    expect(passes).toBeLessThan(100);
  });
});
