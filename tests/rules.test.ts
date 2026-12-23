// tests/rules.test.ts: proves the gamification engine follows the playbook's miles, stage and badge rules.
import { describe, expect, it } from "vitest";
import { applyEvent, MILES, computeStage, dueReviews, liveStreak, migrate, type LearningEvent } from "@/lib/progress/rules";
import { emptyProgress, MODULE_LESSONS, type Progress } from "@/lib/progress/model";
import { exportCode, importCode } from "@/lib/progress/export";

const T0 = new Date(2026, 11, 2, 10, 0, 0);
const MODULES = ["under-the-hood", "behind-the-wheel", "rules-of-the-road"] as const;
const study = (n: number): LearningEvent => ({ type: "answer", lessonId: "1.1", questionId: `s${n}`, correct: true });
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
    const ready = MODULES.reduce(finishModule, emptyProgress(T0));
    const p = run([{ type: "roadTest", score: 85 }, { type: "roadTest", score: 95 }, { type: "roadTest", score: 100 }], ready);
    expect(p.miles - ready.miles).toBe(MILES.roadTestPass + MILES.roadTestHonors);
    expect(p.roadTest?.attempts).toBe(3);
  });
});

describe("streak", () => {
  it("grows only on days the student studies, and pays no miles by itself", () => {
    let p = emptyProgress(T0);
    for (let i = 0; i < 7; i++) p = applyEvent(p, study(i), day(i)).next;
    expect(p.streak.current).toBe(7);
    expect(p.miles).toBe(7 * MILES.firstTryCorrect);
    expect(p.badges.map((b) => b.id)).toContain("week-on-the-road");
  });
  it("does not count a wrong answer or saving a flag as studying", () => {
    const p = run([{ type: "flag", flag: "x" }, { type: "answer", lessonId: "1.1", questionId: "z", correct: false }]);
    expect(p.streak.current).toBe(0);
  });
  it("forgives one missed day per week, then resets", () => {
    let p = applyEvent(emptyProgress(T0), study(0), day(0)).next;
    p = applyEvent(p, study(1), day(2)).next; // rest day used
    expect(p.streak.current).toBe(2);
    p = applyEvent(p, study(2), day(4)).next; // second miss in the same week
    expect(p.streak.current).toBe(1);
  });
  it("shows zero once a streak has lapsed", () => {
    const p = applyEvent(emptyProgress(T0), study(0), day(0)).next;
    expect(liveStreak(p, day(1))).toBe(1);
    expect(liveStreak(p, day(5))).toBe(0);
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
  it("never unlocks a permit with miles alone", () => {
    const p = emptyProgress(T0);
    expect(computeStage({ ...p, miles: 50_000 })).toBe("student");
  });
  it("gives no permit for labs plus a Road Test when no lesson is finished", () => {
    const p = run([
      { type: "lab", labId: "break-the-model", goalReached: true },
      { type: "lab", labId: "bias-lab", goalReached: true },
      { type: "roadTest", score: 100 },
      { type: "drive", night: "tuesday", score: 12, passed: true },
    ]);
    expect(p.stage).toBe("student");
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
  it("a full license needs all modules, 3 labs, the Road Test and The Drive", () => {
    let p = MODULES.reduce(finishModule, emptyProgress(T0));
    p = run([
      { type: "lab", labId: "next-word", goalReached: true },
      { type: "lab", labId: "prompt-gym", goalReached: true },
      { type: "lab", labId: "bias-lab", goalReached: true },
      { type: "roadTest", score: 75 },
    ], p);
    expect(p.stage).toBe("provisional");
    p = run([{ type: "roadTest", score: 85 }], p);
    expect(p.badges.map((b) => b.id)).toContain("licensed");
    expect(p.stage).toBe("provisional");
    p = run([{ type: "drive", night: "tuesday", score: 11, passed: false }], p); // a crash fails the drive
    expect(p.stage).toBe("provisional");
    p = run([{ type: "drive", night: "tuesday", score: 9, passed: true }], p);
    expect(p.stage).toBe("full");
  });
  it("a module needs its check passed, not just its lessons", () => {
    const p = run(MODULE_LESSONS["under-the-hood"].map((id) => ({ type: "lessonDone" as const, lessonId: id })));
    expect(p.stage).toBe("student");
    expect(p.badges.map((b) => b.id)).not.toContain("engine-certified");
  });
});

describe("practice run", () => {
  it("scores a Road Test taken before the lessons, but gives no miles, badge or pass", () => {
    const { next, rewards } = applyEvent(emptyProgress(T0), { type: "roadTest", score: 100 }, T0);
    expect(next.practiceTest).toMatchObject({ best: 100, attempts: 1 });
    expect(next.roadTest).toBeUndefined();
    expect(next.miles).toBe(0);
    expect(rewards).toEqual([]);
  });
});

describe("saves from older versions", () => {
  it("still load, keep their lessons, and lose only a permit that miles bought", () => {
    const old = { ...emptyProgress(T0), miles: 900, stage: "permit" as const, lessons: { "1.1": { done: true, firstTryCorrect: 3, attempts: 3, answered: ["1.1-a", "1.1-b", "1.1-c"] } }, roadTest: { score: 95, best: 95, takenAt: T0.toISOString(), attempts: 1 } };
    const p = migrate(old);
    expect(p.lessons["1.1"].done).toBe(true);
    expect(p.miles).toBe(900);
    expect(p.stage).toBe("student");
    expect(p.roadTest).toBeUndefined();
    expect(p.practiceTest?.best).toBe(95);
    expect(migrate(p)).toEqual(p); // running it twice changes nothing
  });
  it("keep a permit that was earned with Module 1, and a full license from before The Drive", () => {
    expect(migrate({ ...finishModule(emptyProgress(T0), "under-the-hood"), flags: {} }).stage).toBe("permit");
    const full = { ...MODULES.reduce(finishModule, emptyProgress(T0)), stage: "full" as const, flags: {} };
    expect(migrate(full).stage).toBe("full");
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
    const p = run([{ type: "lessonDone", lessonId: "1.1" }, { type: "tool", tool: "citation" }]);
    const code = exportCode(p);
    expect(importCode(code)).toEqual(p);
    expect(importCode("LTL1-notreal")).toBeNull();
    expect(importCode("hello")).toBeNull();
  });
});
