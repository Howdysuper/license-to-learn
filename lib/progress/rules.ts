// lib/progress/rules.ts: the gamification engine as pure functions (no React, no storage).
// applyEvent(progress, event, now) returns the next progress plus the rewards the UI should animate.
import { BADGES } from "@/content/badges";
import type { BadgeRule } from "@/content/types";
import { MODULE_KEYS, MODULE_LESSONS, STAGES, type Endorsement, type LabId, type ModuleKey, type Progress, type ReviewItem, type Stage } from "./model";

/** Miles table (playbook section 10.1). */
export const MILES = {
  lessonDone: 50,
  firstTryCorrect: 10,
  retryCorrect: 5,
  labDone: 100,
  pitStop: 30,
  toolUse: 20,
  toolUsePerDay: 3,
  roadTestPass: 300,
  roadTestHonors: 100,
  streakPerDay: 10,
  streakCap: 70,
} as const;

export const PASS_MARK = 80;
export const REVIEW_GAPS_DAYS: Record<1 | 2 | 3, number> = { 1: 1, 2: 3, 3: 7 };

export type LearningEvent =
  | { type: "visit" }
  | { type: "answer"; lessonId: string; questionId: string; correct: boolean; revealed?: boolean }
  | { type: "lessonDone"; lessonId: string }
  | { type: "moduleCheck"; module: ModuleKey; score: number; total: number }
  | { type: "lab"; labId: LabId; score?: number; goalReached: boolean }
  | { type: "flag"; flag: string; value?: number }
  | { type: "tool"; tool: string }
  | { type: "review"; questionId: string; correct: boolean }
  | { type: "roadTest"; score: number };

export type Reward =
  | { kind: "miles"; amount: number; reason: string }
  | { kind: "badge"; id: string }
  | { kind: "stage"; stage: Stage }
  | { kind: "endorsement"; endorsement: Endorsement };

/* ───────── date helpers (local calendar days) ───────── */
export function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
export function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86_400_000);
}
/** The Monday that starts the week containing d, used for the one-rest-day-per-week rule. */
export function weekKey(d: Date): string {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const offset = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - offset);
  return dayKey(copy);
}
function addDays(now: Date, days: number): string {
  return new Date(now.getTime() + days * 86_400_000).toISOString();
}

/* ───────── derived state ───────── */
export function lessonsDone(p: Progress, ids: readonly string[]): number {
  return ids.filter((id) => p.lessons[id]?.done).length;
}
export function isModuleDone(p: Progress, m: ModuleKey): boolean {
  return lessonsDone(p, MODULE_LESSONS[m]) === MODULE_LESSONS[m].length && !!p.moduleChecks[m]?.passed;
}
export function labsCompleted(p: Progress): number {
  return Object.values(p.labs).filter((l) => l.goalReached).length;
}
export function modulePercent(p: Progress, m: ModuleKey): number {
  const lessons = MODULE_LESSONS[m];
  const units = lessons.length + 1; // the module check counts as one unit
  const done = lessonsDone(p, lessons) + (p.moduleChecks[m]?.passed ? 1 : 0);
  return Math.round((done / units) * 100);
}

export function computeStage(p: Progress): Stage {
  const [m1, m2, m3] = MODULE_KEYS.map((m) => isModuleDone(p, m));
  const labs = labsCompleted(p);
  if (m1 && m2 && m3 && labs >= 3 && (p.roadTest?.best ?? 0) >= PASS_MARK) return "full";
  if (m1 && m2 && labs >= 2) return "provisional";
  if (m1 || p.miles >= 600) return "permit";
  return "student";
}

export function computeEndorsements(p: Progress): Endorsement[] {
  const out: Endorsement[] = [];
  if (p.lessons.E2?.done && p.labs["prompt-gym"]?.goalReached) out.push("C");
  if (p.lessons.E1?.done && p.lessons["2.5"]?.done) out.push("R");
  if (isModuleDone(p, "rules-of-the-road") && p.labs["bias-lab"]?.goalReached && (p.roadTest?.best ?? 0) >= 90) out.push("E");
  return out;
}

export function ruleMet(p: Progress, rule: BadgeRule): boolean {
  if ("lessonDone" in rule) return !!p.lessons[rule.lessonDone]?.done;
  if ("lessonPerfect" in rule) {
    const l = p.lessons[rule.lessonPerfect];
    return !!l?.done && l.answered.length > 0 && l.firstTryCorrect >= l.answered.length;
  }
  if ("moduleDone" in rule) return isModuleDone(p, rule.moduleDone);
  if ("flag" in rule) return (p.flags[rule.flag] ?? 0) >= (rule.atLeast ?? 1);
  if ("labGoal" in rule) return !!p.labs[rule.labGoal]?.goalReached;
  if ("labsDone" in rule) return labsCompleted(p) >= rule.labsDone;
  if ("streak" in rule) return Math.max(p.streak.current, p.streak.best) >= rule.streak;
  if ("roadTestPass" in rule) return (p.roadTest?.best ?? 0) >= PASS_MARK;
  return false;
}

/** Review items due now (Pit Stops). */
export function dueReviews(p: Progress, now: Date): ReviewItem[] {
  return p.review.filter((r) => new Date(r.dueAt).getTime() <= now.getTime());
}

/* ───────── the engine ───────── */
export function applyEvent(prev: Progress, e: LearningEvent, now: Date = new Date()): { next: Progress; rewards: Reward[] } {
  // structuredClone keeps the function pure: the caller's object is never mutated
  const p: Progress = structuredClone(prev);
  const rewards: Reward[] = [];
  const award = (amount: number, reason: string) => {
    if (amount <= 0) return;
    p.miles += amount;
    rewards.push({ kind: "miles", amount, reason });
  };
  const today = dayKey(now);

  switch (e.type) {
    case "visit": {
      const s = p.streak;
      if (s.lastDay === today) break;
      const gap = s.lastDay ? daysBetween(s.lastDay, today) : Infinity;
      const week = weekKey(now);
      if (gap === 1) s.current += 1;
      else if (gap === 2 && s.restUsedWeek !== week) {
        s.current += 1; // one free rest day per week keeps the streak alive
        s.restUsedWeek = week;
      } else s.current = 1;
      s.lastDay = today;
      s.best = Math.max(s.best, s.current);
      award(Math.min(MILES.streakPerDay * s.current, MILES.streakCap), `Daily drive: day ${s.current}`);
      break;
    }
    case "answer": {
      const l = (p.lessons[e.lessonId] ??= { done: false, firstTryCorrect: 0, attempts: 0, answered: [] });
      if (l.answered.includes(e.questionId)) break; // already solved: no farming
      const triedBefore = p.flags[`tried:${e.questionId}`] === 1;
      l.attempts += 1;
      if (e.correct && !e.revealed) {
        l.answered.push(e.questionId);
        if (!triedBefore) {
          l.firstTryCorrect += 1;
          award(MILES.firstTryCorrect, "Correct on the first try");
        } else award(MILES.retryCorrect, "Correct on a retry");
      } else if (e.revealed) {
        l.answered.push(e.questionId); // answer shown: no miles, but it counts as seen
      } else {
        p.flags[`tried:${e.questionId}`] = 1;
        if (!p.review.some((r) => r.questionId === e.questionId)) {
          p.review.push({ questionId: e.questionId, lessonId: e.lessonId, dueAt: addDays(now, REVIEW_GAPS_DAYS[1]), box: 1 });
        }
      }
      break;
    }
    case "lessonDone": {
      const l = (p.lessons[e.lessonId] ??= { done: false, firstTryCorrect: 0, attempts: 0, answered: [] });
      if (!l.done) {
        l.done = true;
        l.completedAt = now.toISOString();
        award(MILES.lessonDone, "Lesson complete");
      }
      break;
    }
    case "moduleCheck": {
      const prevCheck = p.moduleChecks[e.module];
      const pct = e.total > 0 ? Math.round((e.score / e.total) * 100) : 0;
      p.moduleChecks[e.module] = { passed: (prevCheck?.passed ?? false) || pct >= PASS_MARK, best: Math.max(prevCheck?.best ?? 0, pct) };
      break;
    }
    case "lab": {
      const lab = (p.labs[e.labId] ??= { goalReached: false });
      if (e.score !== undefined) lab.best = Math.max(lab.best ?? 0, e.score);
      if (e.goalReached && !lab.goalReached) {
        lab.goalReached = true;
        lab.completedAt = now.toISOString();
        award(MILES.labDone, "Test Track lab complete");
      }
      break;
    }
    case "flag": {
      p.flags[e.flag] = Math.max(p.flags[e.flag] ?? 0, e.value ?? 1);
      break;
    }
    case "tool": {
      if (p.toolUse.day !== today) p.toolUse = { day: today, count: 0 };
      if (p.toolUse.count < MILES.toolUsePerDay) {
        p.toolUse.count += 1;
        award(MILES.toolUse, "Toolkit used");
      }
      break;
    }
    case "review": {
      const i = p.review.findIndex((r) => r.questionId === e.questionId);
      if (i === -1) break;
      const item = p.review[i];
      const onTime = new Date(item.dueAt).getTime() <= now.getTime();
      if (e.correct) {
        if (onTime) award(MILES.pitStop, "Pit Stop review on time");
        if (item.box === 3) p.review.splice(i, 1);
        else {
          const box = (item.box + 1) as 2 | 3;
          p.review[i] = { ...item, box, dueAt: addDays(now, REVIEW_GAPS_DAYS[box]) };
        }
      } else p.review[i] = { ...item, box: 1, dueAt: addDays(now, REVIEW_GAPS_DAYS[1]) };
      break;
    }
    case "roadTest": {
      const prevRt = p.roadTest;
      const wasPassed = (prevRt?.best ?? 0) >= PASS_MARK;
      const best = Math.max(prevRt?.best ?? 0, e.score);
      p.roadTest = { score: e.score, best, takenAt: now.toISOString(), attempts: (prevRt?.attempts ?? 0) + 1, passedAt: prevRt?.passedAt };
      if (e.score >= PASS_MARK && !wasPassed) {
        p.roadTest.passedAt = now.toISOString();
        award(MILES.roadTestPass, "Road Test passed");
      }
      if (e.score >= 90 && !p.flags["road-test-honors"]) {
        p.flags["road-test-honors"] = 1;
        award(MILES.roadTestHonors, "Road Test with honors (90%+)");
      }
      break;
    }
  }

  // recompute stage (never goes backwards), endorsements and badges
  const stage = computeStage(p);
  if (STAGES.indexOf(stage) > STAGES.indexOf(p.stage)) {
    p.stage = stage;
    rewards.push({ kind: "stage", stage });
  }
  for (const en of computeEndorsements(p)) {
    if (!p.endorsements.includes(en)) {
      p.endorsements.push(en);
      rewards.push({ kind: "endorsement", endorsement: en });
    }
  }
  for (const b of BADGES) {
    if (!p.badges.some((x) => x.id === b.id) && ruleMet(p, b.when)) {
      p.badges.push({ id: b.id, earnedAt: now.toISOString() });
      rewards.push({ kind: "badge", id: b.id });
    }
  }
  return { next: p, rewards };
}

export const STAGE_INFO: Record<Stage, { name: string; next: string }> = {
  student: { name: "Student Driver", next: "Finish Module 1 (or drive 600 miles) for your Learner's Permit." },
  permit: { name: "Learner's Permit", next: "Finish Modules 1 and 2 and two labs for your Provisional License." },
  provisional: { name: "Provisional License", next: "Finish all three modules, three labs and pass the Road Test for your Full AI License." },
  full: { name: "Full AI License", next: "You're licensed. Add endorsements with electives and labs." },
};
