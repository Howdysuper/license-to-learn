// tests/rules.test.ts: proves the gamification engine follows the playbook's miles, stage and badge rules.
import { describe, expect, it } from "vitest";
import { applyEvent, MILES, computeStage, dueReviews, type LearningEvent } from "@/lib/progress/rules";
import { emptyProgress, MODULE_LESSONS, type Progress } from "@/lib/progress/model";
import { exportCode, importCode } from "@/lib/progress/export";

const T0 = new Date(2026, 11, 2, 10, 0, 0);
const day = (n: number) => new Date(T0.getTime() + n * 86_400_000);

function run(events: LearningEvent[], start = emptyProgress(T0), now = T0): Progress {
  return events.reduce((p, e) => applyEvent(p, e, now).next, start);
}
function finishModule(p: Progress, m: keyof typeof MODULE_LESSONS): Progress {
  const events: LearningEvent[] = MODULE_LESSONS[m].map((id) => ({ type: "lessonDone", lessonId: id }));
  events.push({ type: "moduleCheck", module: m, score: 5, total: 5 });
  return run(events, p);
}

describe("miles", () => {
  it("awards 50 once per lesson", () => {
    const p = run([{ type: "lessonDone", lessonId: "1.1" }, { type: "lessonDone", lessonId: "1.1" }]);
    expect(p.miles).toBe(MILES.lessonDone);
  });
  it("awards 10 for first-try correct and 5 for a retry", () => {
    const first = run([{ type: "answer", lessonId: "1.1", questionId: "q1", correct: true }]);
    expect(first.miles).toBe(10);
    const retry = run([
      { type: "answer", lessonId: "1.1", questionId: "q2", correct: false },
      { type: "answer", lessonId: "1.1", questionId: "q2", correct: true },
    ]);
    expect(retry.miles).toBe(5);
  });
  it("gives no miles after the answer is revealed, and no repeat miles", () => {
    const p = run([
      { type: "answer", lessonId: "1.1", questionId: "q3", correct: false },
      { type: "answer", lessonId: "1.1", questionId: "q3", correct: true, revealed: true },
      { type: "answer", lessonId: "1.1", questionId: "q3", correct: true },
    ]);
    expect(p.miles).toBe(0);
  });
  it("caps toolkit miles at 3 uses per day", () => {
    const uses: LearningEvent[] = Array.from({ length: 5 }, () => ({ type: "tool", tool: "citation" }));
    expect(run(uses).miles).toBe(3 * MILES.toolUse);
  });
  it("awards a lab only once, when the goal is reached", () => {
    const p = run([
      { type: "lab", labId: "teach-a-machine", score: 60, goalReached: false },
      { type: "lab", labId: "teach-a-machine", score: 90, goalReached: true },
      { type: "lab", labId: "teach-a-machine", score: 95, goalReached: true },
    ]);
    expect(p.miles).toBe(MILES.labDone);
    expect(p.labs["teach-a-machine"].best).toBe(95);
  });
  it("road test pass is 300, plus 100 for 90% or more, never twice", () => {
    const p = run([{ type: "roadTest", score: 85 }, { type: "roadTest", score: 95 }, { type: "roadTest", score: 100 }]);
    expect(p.miles).toBe(MILES.roadTestPass + MILES.roadTestHonors);
    expect(p.roadTest?.attempts).toBe(3);
  });
});

describe("streak", () => {
  it("grows on consecutive days and caps the bonus at 70", () => {
    let p = emptyProgress(T0);
    for (let i = 0; i < 10; i++) p = applyEvent(p, { type: "visit" }, day(i)).next;
    expect(p.streak.current).toBe(10);
    // 10+20+...+70 then 70,70,70
    expect(p.miles).toBe(10 + 20 + 30 + 40 + 50 + 60 + 70 + 70 + 70 + 70);
  });
  it("forgives one missed day per week, then resets", () => {
    let p = emptyProgress(T0);
    p = applyEvent(p, { type: "visit" }, day(0)).next;
    p = applyEvent(p, { type: "visit" }, day(2)).next; // rest day used
    expect(p.streak.current).toBe(2);
    p = applyEvent(p, { type: "visit" }, day(4)).next; // second miss in the same week
    expect(p.streak.current).toBe(1);
  });
  it("visiting twice in a day changes nothing", () => {
    const p = run([{ type: "visit" }, { type: "visit" }]);
    expect(p.streak.current).toBe(1);
    expect(p.miles).toBe(10);
  });
});

describe("pit stop reviews", () => {
  it("schedules a missed question for tomorrow and moves it through boxes 1, 3, 7 days", () => {
    let p = run([{ type: "answer", lessonId: "1.5", questionId: "q9", correct: false }]);
    expect(p.review).toHaveLength(1);
    expect(dueReviews(p, T0)).toHaveLength(0);
    expect(dueReviews(p, day(1))).toHaveLength(1);
    p = applyEvent(p, { type: "review", questionId: "q9", correct: true }, day(1)).next;
    expect(p.review[0].box).toBe(2);
    expect(p.miles).toBe(MILES.pitStop);
    p = applyEvent(p, { type: "review", questionId: "q9", correct: true }, day(4)).next;
    expect(p.review[0].box).toBe(3);
    p = applyEvent(p, { type: "review", questionId: "q9", correct: true }, day(11)).next;
    expect(p.review).toHaveLength(0);
  });
  it("a wrong review goes back to box 1", () => {
    let p = run([{ type: "answer", lessonId: "1.5", questionId: "q9", correct: false }]);
    p = applyEvent(p, { type: "review", questionId: "q9", correct: true }, day(1)).next;
    p = applyEvent(p, { type: "review", questionId: "q9", correct: false }, day(4)).next;
    expect(p.review[0].box).toBe(1);
  });
});

describe("stages", () => {
  it("starts as a student driver and gets a permit at 600 miles", () => {
    const p = emptyProgress(T0);
    expect(computeStage(p)).toBe("student");
    expect(computeStage({ ...p, miles: 600 })).toBe("permit");
  });
  it("module 1 done gives a permit; modules 1-2 + 2 labs give provisional", () => {
    let p = finishModule(emptyProgress(T0), "under-the-hood");
    expect(p.stage).toBe("permit");
    p = finishModule(p, "behind-the-wheel");
    p = run([
      { type: "lab", labId: "next-word", goalReached: true },
      { type: "lab", labId: "prompt-gym", goalReached: true },
    ], p);
    expect(p.stage).toBe("provisional");
  });
  it("full license needs all modules, 3 labs and a road test of 80%+", () => {
    let p = emptyProgress(T0);
    for (const m of ["under-the-hood", "behind-the-wheel", "rules-of-the-road"] as const) p = finishModule(p, m);
    p = run([
      { type: "lab", labId: "next-word", goalReached: true },
      { type: "lab", labId: "prompt-gym", goalReached: true },
      { type: "lab", labId: "bias-lab", goalReached: true },
      { type: "roadTest", score: 75 },
    ], p);
    expect(p.stage).toBe("provisional");
    p = run([{ type: "roadTest", score: 85 }], p);
    expect(p.stage).toBe("full");
    expect(p.badges.map((b) => b.id)).toContain("licensed");
  });
  it("a module needs its check passed, not just its lessons", () => {
    const p = run(MODULE_LESSONS["under-the-hood"].map((id) => ({ type: "lessonDone" as const, lessonId: id })));
    expect(p.stage).toBe("student");
    expect(p.badges.map((b) => b.id)).not.toContain("engine-certified");
  });
});

describe("badges", () => {
  it("awards a badge once with a reward event", () => {
    const first = applyEvent(emptyProgress(T0), { type: "lessonDone", lessonId: "1.1" }, T0);
    expect(first.rewards.some((r) => r.kind === "badge" && r.id === "learner-ahead")).toBe(true);
    const again = applyEvent(first.next, { type: "lessonDone", lessonId: "1.1" }, T0);
    expect(again.rewards).toHaveLength(0);
  });
  it("Data Crossing needs every check right on the first try", () => {
    const perfect = run([
      { type: "answer", lessonId: "1.2", questionId: "a", correct: true },
      { type: "answer", lessonId: "1.2", questionId: "b", correct: true },
      { type: "lessonDone", lessonId: "1.2" },
    ]);
    expect(perfect.badges.map((b) => b.id)).toContain("data-crossing");
    const slip = run([
      { type: "answer", lessonId: "1.2", questionId: "a", correct: false },
      { type: "answer", lessonId: "1.2", questionId: "a", correct: true },
      { type: "lessonDone", lessonId: "1.2" },
    ]);
    expect(slip.badges.map((b) => b.id)).not.toContain("data-crossing");
  });
  it("flag badges respect their thresholds", () => {
    const two = run([{ type: "flag", flag: "cards-saved", value: 2 }]);
    expect(two.badges.map((b) => b.id)).not.toContain("study-coach");
    const three = run([{ type: "flag", flag: "cards-saved", value: 3 }]);
    expect(three.badges.map((b) => b.id)).toContain("study-coach");
  });
});

describe("purity and export", () => {
  it("never mutates the input progress", () => {
    const start = emptyProgress(T0);
    const snapshot = JSON.stringify(start);
    applyEvent(start, { type: "lessonDone", lessonId: "1.1" }, T0);
    expect(JSON.stringify(start)).toBe(snapshot);
  });
  it("round-trips through an export code and rejects garbage", () => {
    const p = run([{ type: "lessonDone", lessonId: "1.1" }, { type: "visit" }]);
    const code = exportCode(p);
    expect(importCode(code)).toEqual(p);
    expect(importCode("LTL1-notreal")).toBeNull();
    expect(importCode("hello")).toBeNull();
  });
});
