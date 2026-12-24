// tests/labs.test.ts: checks the lab algorithms behave as the lessons claim.
import { describe, expect, it } from "vitest";
import { runBiasLab } from "@/lib/labs/bias";
import { buildModel, generate, nextProbs, seeded, applyTemperature } from "@/lib/labs/ngram";
import { CORPUS, SENTENCE_COUNT } from "@/content/corpus";
import { ANSWERS, POSTS } from "@/content/posts";
import { CHANGE_LIMIT, changedShare, judgeChange } from "@/lib/labs/digits";
import { argmax, carelessHelper, knnPredict } from "@/lib/labs/knn";
import { outlineFeatures } from "@/lib/labs/shapes";
import { logLoss, train } from "@/lib/labs/logreg";
import { scorePrompt, GYM_TASKS, taskPassed } from "@/lib/labs/craft";
import { apaChat, apaTool, mla, disclosure } from "@/lib/tools/citation";
import { decide, POLICIES, TASKS } from "@/content/policy";
import { drawRoadTest, ROAD_TEST } from "@/content/roadtest";
import { REFERENCES, refById, shortCite } from "@/content/references";
import { termById } from "@/content/glossary";
import { ALL_LESSONS } from "@/content/lessons";

const START = { useZip: true, shareGroup2: 0.15, fairLabels: false };

describe("bias lab", () => {
  it("adding more Group 2 students does not close the gap, because the old decisions are still unfair", () => {
    const gaps = [0.15, 0.3, 0.5].map((shareGroup2) => runBiasLab({ ...START, shareGroup2 }).gap);
    expect(gaps).toEqual([37, 37, 37]);
    expect(runBiasLab(START)).toMatchObject({ rate1: 63, rate2: 26 }); // the numbers quoted in the lab
  });
  it("fixing the labels, or removing the zip-code proxy, does", () => {
    expect(runBiasLab({ ...START, fairLabels: true }).gap).toBeLessThan(5);
    expect(runBiasLab({ ...START, useZip: false }).gap).toBeLessThan(5);
  });
});

/** Raw RGBA pixels of a random shape, so the backup model can be tested without a browser. */
function shapePixels(cls: number, rand: () => number, n = 96): number[] {
  const size = n * (0.18 + rand() * 0.2);
  const cx = n * (0.4 + rand() * 0.2);
  const cy = n * (0.4 + rand() * 0.2);
  const t = rand() * Math.PI * 2;
  const out: number[] = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = ((x - cx) * Math.cos(t) + (y - cy) * Math.sin(t)) / size;
    const v = (-(x - cx) * Math.sin(t) + (y - cy) * Math.cos(t)) / size;
    const inside = cls === 0 ? u * u + v * v < 1 : cls === 1 ? v < 0.75 && v > -1 + Math.abs(u) * (1.75 / 0.95) : Math.max(Math.abs(u), Math.abs(v)) < 0.85;
    const speck = rand() * 14;
    out.push(...(inside ? [30, 90, 168] : [247 - speck, 245 - speck, 240 - speck]), 255);
  }
  return out;
}

describe("teach a machine", () => {
  const sample = (cls: number, rand: () => number) => ({ vec: outlineFeatures(shapePixels(cls, rand), 96, 96), label: cls });
  it("a careless helper drops accuracy below 75% every time, and only by changing labels", () => {
    for (let seed = 1; seed <= 8; seed++) {
      const rand = seeded(seed * 101);
      const training = [0, 1, 2].flatMap((c) => Array.from({ length: 20 }, () => sample(c, rand)));
      const test = Array.from({ length: 12 }, (_, i) => sample(i % 3, rand));
      const accuracy = (examples: typeof training) => test.filter((t) => argmax(knnPredict(examples, t.vec, 3)) === t.label).length / test.length;
      const bad = carelessHelper(training, 2, 1);
      expect(bad.filter((e, i) => e.label !== training[i].label)).toHaveLength(18);
      expect(bad.map((e) => e.vec)).toEqual(training.map((e) => e.vec));
      expect(accuracy(training), `seed ${seed}`).toBeGreaterThanOrEqual(0.8);
      expect(accuracy(bad), `seed ${seed}`).toBeLessThan(0.75);
    }
  });
});

describe("break the model", () => {
  const says = (d: number, p: number) => Array.from({ length: 10 }, (_, i) => (i === d ? p : (1 - p) / 9));
  it("can't be won by claiming a different digit", () => {
    expect(judgeChange(8, says(3, 0.9), says(3, 0.9), 0)).toBe("same");
  });
  it("can't be won by drawing a new digit over the old one", () => {
    expect(judgeChange(3, says(3, 0.9), says(8, 0.9), CHANGE_LIMIT + 0.01)).toBe("too-much");
  });
  it("is won by a small change that makes it wrong and sure", () => {
    expect(judgeChange(3, says(3, 0.9), says(8, 0.7), 0.05)).toBe("fooled");
    expect(judgeChange(3, says(3, 0.9), says(8, 0.4), 0.05)).toBe("unsure");
  });
  it("measures change as a share of the original ink", () => {
    const px = (bits: number[]) => bits.flatMap((b) => [b ? 0 : 255, 0, 0, 255]);
    expect(changedShare(px([1, 1, 1, 1, 0]), px([1, 1, 1, 0, 1]))).toBe(0.5);
  });
});

describe("real or rendered", () => {
  it("has four of each answer, and zooming in never settles a post", () => {
    for (const a of ANSWERS) expect(POSTS.filter((p) => p.answer === a.id), a.id).toHaveLength(4);
    expect(POSTS.find((p) => p.id === "flood")!.answer).toBe("misleading");
    for (const p of POSTS) {
      expect(p.settles.length, p.id).toBeGreaterThan(0);
      expect(p.settles, p.id).not.toContain("zoom");
    }
  });
});

describe("next-word engine", () => {
  const model = buildModel(CORPUS);
  it("gives the odds that Lesson 1.5 quotes for 'the light turned'", () => {
    const { probs, source } = nextProbs(model, "The light turned");
    expect(source).toBe("trigram");
    const example = ALL_LESSONS.find((l) => l.id === "1.5")!.example.body.join(" ");
    for (const p of probs.slice(0, 3)) expect(example).toContain(`${p.word} ${Math.round(p.p * 100)}%`);
    expect(probs.slice(0, 3).map((p) => p.word)).toEqual(["green", "red", "yellow"]);
  });
  it("counts its sentences instead of guessing", () => {
    expect(SENTENCE_COUNT).toBe(new Set(CORPUS.trim().split("\n")).size);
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
  const c = { tool: "ChatGPT", company: "OpenAI", version: "GPT-5", date: "2027-03-03", prompt: "Explain the causes of the Dust Bowl.", url: "https://chatgpt.com", chatTitle: "Causes of the Dust Bowl", shareUrl: "https://chatgpt.com/share/abc" };
  it("APA 7, one chat", () => expect(apaChat(c)).toBe("OpenAI. (2027, March 3). Causes of the Dust Bowl [Generative AI chat]. ChatGPT. https://chatgpt.com/share/abc"));
  it("APA 7, one chat with no link yet", () => expect(apaChat({ ...c, shareUrl: "" })).toContain("[paste the chat's share link]"));
  it("APA 7, the tool", () => expect(apaTool(c)).toBe("OpenAI. (2027). ChatGPT [Large language model]. https://chatgpt.com"));
  it("MLA 9", () => expect(mla(c)).toBe('"Explain the causes of the Dust Bowl" prompt. ChatGPT, model GPT-5, OpenAI, 3 Mar. 2027, chatgpt.com/share/abc.'));
  it("MLA 9, a tool with no share link", () => expect(mla({ ...c, shareUrl: "" })).toBe('"Explain the causes of the Dust Bowl" prompt. ChatGPT, model GPT-5, OpenAI, 3 Mar. 2027, chatgpt.com.'));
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
