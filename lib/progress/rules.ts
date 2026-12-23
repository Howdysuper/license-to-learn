// lib/progress/rules.ts: the gamification engine as pure functions (no React, no storage).
// applyEvent(progress, event, now) returns the next progress plus the rewards the UI should animate.
import { BADGES } from "@/content/badges";
import type { BadgeRule } from "@/content/types";
import { MODULE_KEYS, MODULE_LESSONS, STAGES, type Endorsement, type LabId, type ModuleKey, type Progress, type ReviewItem, type Stage } from "./model";

/** Miles are a record of study. They never unlock a stage, and opening the site earns none. */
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
  drivePass: 300,
} as const;

export const PASS_MARK = 80;
export const REVIEW_GAPS_DAYS: Record<1 | 2 | 3, number> = { 1: 1, 2: 3, 3: 7 };

export type LearningEvent =
  | { type: "answer"; lessonId: string; questionId: string; correct: boolean; revealed?: boolean }
  | { type: "lessonDone"; lessonId: string }
  | { type: "moduleCheck"; module: ModuleKey; score: number; total: number }
  | { type: "lab"; labId: LabId; score?: number; goalReached: boolean }
  | { type: "flag"; flag: string; value?: number }
  | { type: "tool"; tool: string }
  | { type: "review"; questionId: string; correct: boolean }
  | { type: "roadTest"; score: number }
  | { type: "drive"; night: string; score: number; passed: boolean };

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
  if (m1 && m2 && m3 && labs >= 3 && (p.roadTest?.best ?? 0) >= PASS_MARK && p.drive?.passedAt) return "full";
  if (m1 && m2 && labs >= 2) return "provisional";
  if (m1) return "permit";
  return "student";
}

/** The Road Test counts once all 18 lessons are finished. Before that it is a practice run. */
export function roadTestCounts(p: Progress): boolean {
  return MODULE_KEYS.every((m) => lessonsDone(p, MODULE_LESSONS[m]) === MODULE_LESSONS[m].length);
}

/** Today's streak: zero if the student has missed more days than the weekly rest day covers. */
export function liveStreak(p: Progress, now: Date): number {
  if (!p.streak.lastDay) return 0;
  const gap = daysBetween(p.streak.lastDay, dayKey(now));
  return gap <= 1 || (gap === 2 && p.streak.restUsedWeek !== weekKey(now)) ? p.streak.current : 0;
}

/** Did this event show real study? Opening a page, a wrong answer or a revealed answer does not. */
function isStudy(e: LearningEvent): boolean {
  if (e.type === "answer") return e.correct && !e.revealed;
  if (e.type === "lab") return e.goalReached;
  if (e.type === "review") return e.correct;
  return e.type === "lessonDone" || e.type === "moduleCheck" || e.type === "roadTest" || e.type === "drive";
}

/**
 * Bring a save from an older version up to today's rules. Lessons, labs, miles and badges are kept.
 * Two things change once: a permit bought with miles goes back to Student Driver, and a Road Test taken
 * before the lessons becomes a practice run.
 */
export function migrate(old: Progress): Progress {
  if (old.flags["rules-v2"]) return old;
  const p = structuredClone(old);
  p.flags["rules-v2"] = 1;
  if (p.stage === "permit" && !isModuleDone(p, "under-the-hood")) p.stage = "student";
  if (p.roadTest && !roadTestCounts(p)) {
    p.practiceTest = { best: p.roadTest.best, takenAt: p.roadTest.takenAt, attempts: p.roadTest.attempts };
    delete p.roadTest;
  }
  return p;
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
  if (isStudy(e)) {
    const s = p.streak;
    const gap = s.lastDay ? daysBetween(s.lastDay, today) : Infinity;
    if (gap > 0) {
      const week = weekKey(now);
      if (gap === 1) s.current += 1;
      else if (gap === 2 && s.restUsedWeek !== week) {
        s.current += 1; // one free rest day per week keeps the streak alive
        s.restUsedWeek = week;
      } else s.current = 1;
      s.lastDay = today;
      s.best = Math.max(s.best, s.current);
    }
  }

  switch (e.type) {
    case "answer": {
      const l = (p.lessons[e.lessonId] ??= { done: false, firstTryCorrect: 0, attempts: 0, answered: [] });
      if (l.answered.includes(e.questionId)) break; // already solved: no farming
      const triedBefore = p.flags[`tried:${e.questionId}`] === 1;
      l.attempts += 1;
      if (e.correct && !e.revealed) {
        l.answered.push(e.questionId);
        if (p.flags[`shown:${e.questionId}`]) break; // the answer was on screen first: solved, but no miles
        if (!triedBefore) {
          l.firstTryCorrect += 1;
          award(MILES.firstTryCorrect, "Correct on the first try");
        } else award(MILES.retryCorrect, "Correct on a retry");
      } else if (e.revealed) {
        p.flags[`shown:${e.questionId}`] = 1; // seeing the answer does not solve it; the question comes back shuffled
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
      if (!roadTestCounts(p)) {
        const prev = p.practiceTest;
        p.practiceTest = { best: Math.max(prev?.best ?? 0, e.score), takenAt: now.toISOString(), attempts: (prev?.attempts ?? 0) + 1 };
        break;
      }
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

  if (e.type === "drive") {
    const prev = p.drive;
    p.drive = {
      best: Math.max(prev?.best ?? 0, e.score),
      attempts: (prev?.attempts ?? 0) + 1,
      nights: { ...prev?.nights, [e.night]: Math.max(prev?.nights[e.night] ?? 0, e.score) },
      passedAt: prev?.passedAt,
    };
    if (e.passed && !prev?.passedAt) {
      p.drive.passedAt = now.toISOString();
      award(MILES.drivePass, "Passed The Drive");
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
  student: { name: "Student Driver", next: "Finish the six lessons in Module 1 and pass its check for your Learner's Permit." },
  permit: { name: "Learner's Permit", next: "Finish Modules 1 and 2 and two labs for your Provisional License." },
  provisional: { name: "Provisional License", next: "Finish all three modules, three labs, the Road Test and The Drive for your Full AI License." },
  full: { name: "Full AI License", next: "You're licensed. Add endorsements with electives and labs." },
};
