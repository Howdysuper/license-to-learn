// tests/labs.test.ts: checks the lab algorithms behave as the lessons claim.
import { describe, expect, it } from "vitest";
import { runBiasLab } from "@/lib/labs/bias";
import { buildModel, generate, nextProbs, seeded, applyTemperature } from "@/lib/labs/ngram";
import { CORPUS } from "@/content/corpus";
import { logLoss, train } from "@/lib/labs/logreg";
import { scorePrompt, GYM_TASKS, taskPassed } from "@/lib/labs/craft";
import { apa, mla, disclosure } from "@/lib/tools/citation";
import { decide, POLICIES, TASKS } from "@/content/policy";
import { drawRoadTest, ROAD_TEST } from "@/content/roadtest";
import { REFERENCES, refById, shortCite } from "@/content/references";
import { termById } from "@/content/glossary";
import { ALL_LESSONS } from "@/content/lessons";

describe("bias lab", () => {
  it("starts unfair and can be fixed below a 5-point gap", () => {
    const start = runBiasLab({ useZip: true, shareGroup2: 0.15, fairLabels: false });
    console.log("start", start);
    expect(start.gap).toBeGreaterThan(20);
    const noZip = runBiasLab({ useZip: false, shareGroup2: 0.15, fairLabels: false });
    console.log("noZip", noZip);
    const fair = runBiasLab({ useZip: true, shareGroup2: 0.5, fairLabels: true });
    console.log("fair", fair);
    expect(Math.min(noZip.gap, fair.gap)).toBeLessThan(5);
  });
});

describe("next-word engine", () => {
  const model = buildModel(CORPUS);
  it("predicts book as the top word after 'the student opened the'", () => {
    const { probs, source } = nextProbs(model, "The student opened the");
    expect(source).toBe("trigram");
    expect(probs[0].word).toBe("book");
  });
  it("temperature 0 is deterministic and probabilities sum to 1", () => {
    const a = generate(model, "The teacher", 8, 0, seeded(1)).join(" ");
    const b = generate(model, "The teacher", 8, 0, seeded(99)).join(" ");
    expect(a).toBe(b);
    const p = applyTemperature(nextProbs(model, "The class").probs, 1.5);
    expect(p.reduce((s, x) => s + x.p, 0)).toBeCloseTo(1, 6);
  });
  it("same seed gives same text", () => {
    expect(generate(model, "I", 10, 1, seeded(7))).toEqual(generate(model, "I", 10, 1, seeded(7)));
  });
});

describe("logistic regression", () => {
  it("training reduces loss", () => {
    const X = [[0, 0], [0, 1], [1, 0], [1, 1]];
    const y = [0, 0, 0, 1];
    const before = logLoss({ w: [0, 0], b: 0 }, X, y);
    const after = logLoss(train(X, y, { epochs: 800, lr: 1 }), X, y);
    expect(after).toBeLessThan(before / 2);
  });
});

describe("prompt rubric", () => {
  it("weak prompts fail and a strong prompt scores 5 with a boundary", () => {
    for (const t of GYM_TASKS) expect(taskPassed(t, scorePrompt(t.weak))).toBe(false);
    const strong = scorePrompt("I'm a 10th grader studying for a biology test. Act as a patient tutor. Quiz me with 5 questions, one at a time, in a friendly tone, and don't give the answer until I try.");
    expect(strong.score).toBe(5);
    expect(strong.boundary).toBe(true);
  });
});

describe("citation builder (golden outputs)", () => {
  const c = { tool: "ChatGPT", company: "OpenAI", version: "GPT-5", date: "2027-03-03", prompt: "Explain the causes of the Dust Bowl.", url: "https://chatgpt.com" };
  it("APA 7", () => expect(apa(c)).toBe("OpenAI. (2027). ChatGPT (GPT-5 version) [Large language model]. https://chatgpt.com"));
  it("MLA 9", () => expect(mla(c)).toBe('"Explain the causes of the Dust Bowl" prompt. ChatGPT, GPT-5 version, OpenAI, 3 Mar. 2027, chatgpt.com.'));
  it("disclosure", () => expect(disclosure(c, ["brainstorm topics", "quiz me"], "")).toBe("I used ChatGPT (OpenAI) on March 3, 2027 to brainstorm topics and quiz me. All writing and final decisions are my own."));
});

describe("policy decoder table", () => {
  it("has a verdict for every cell, and No AI never says GO", () => {
    for (const t of TASKS) for (const p of POLICIES) {
      const cell = decide(p.id, t.id)!;
      expect(["GO", "ASK", "STOP"]).toContain(cell.verdict);
      expect(cell.note.length).toBeGreaterThan(10);
      if (p.id === "no-ai") expect(cell.verdict).not.toBe("GO");
    }
  });
  it("writing a paragraph is never GO without disclosure policies", () => {
    expect(decide("ideas", "paragraph")!.verdict).toBe("STOP");
    expect(decide("no-ai", "paragraph")!.verdict).toBe("STOP");
  });
});

describe("road test", () => {
  it("has 14 questions per module and draws 20 with at least 6 per module", () => {
    for (const m of [1, 2, 3]) expect(ROAD_TEST.filter((q) => q.module === m)).toHaveLength(14);
    const draw = drawRoadTest(20, 6, seeded(5));
    expect(draw).toHaveLength(20);
    expect(new Set(draw.map((q) => q.id)).size).toBe(20);
    for (const m of [1, 2, 3]) expect(draw.filter((q) => q.module === m).length).toBeGreaterThanOrEqual(6);
  });
});

describe("reference labels and content integrity", () => {
  it("shortens author lists", () => {
    expect(shortCite(refById("ai4k12")!)).toBe("Touretzky et al. (2019)");
    expect(shortCite(refById("pew-2026")!)).toBe("Pew Research Center (2026)");
    expect(shortCite(refById("dastin-2018")!)).toBe("Dastin (2018)");
    expect(new Set(REFERENCES.map((r) => r.id)).size).toBe(REFERENCES.length);
  });
  it("every glossary link, citation and source in the lessons resolves", () => {
    for (const lesson of ALL_LESSONS) {
      const text = JSON.stringify(lesson);
      for (const [, id] of text.matchAll(/\[\[([^\]|]+)/g)) expect(termById(id), `${lesson.id}: ${id}`).toBeTruthy();
      for (const [, id] of text.matchAll(/\{\{([^}]+)\}\}/g)) expect(refById(id), `${lesson.id}: ${id}`).toBeTruthy();
      for (const id of lesson.sources) expect(refById(id), `${lesson.id}: ${id}`).toBeTruthy();
      for (const q of lesson.check) expect(q.options[q.answer], q.id).toBeTruthy();
    }
  });
});
