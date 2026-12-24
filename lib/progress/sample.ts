// lib/progress/sample.ts: a made-up student who is partway through the course, so anyone can see what the Garage, the license and
// the reviews look like without doing two weeks of lessons first. Nobody typed these numbers in: the events below go through the
// same rules (rules.ts) as a real student's, one study day at a time.
import { LESSONS, lessonHref } from "@/content/catalog";
import { ALL_LESSONS } from "@/content/lessons";
import { emptyProgress, type LabId, type ModuleKey, type Progress } from "./model";
import { applyEvent, migrate, type LearningEvent } from "./rules";

/** What the sample student did on each study day, oldest first. "module" is that module's check, out of 5. */
type Day = { lessons?: string[]; /** Lessons where the first question was missed once. */ missed?: string[]; labs?: LabId[]; module?: [ModuleKey, number]; flags?: [string, number?][] };
const DAYS: Day[] = [
  { lessons: ["1.1", "1.2"] },
  { lessons: ["1.3", "1.4"], missed: ["1.3"], flags: [["gradient-watched"]] },
  { lessons: ["1.5", "1.6"], module: ["under-the-hood", 4] },
  { labs: ["teach-a-machine", "break-the-model"] },
  { lessons: ["2.1", "2.2"], flags: [["think-first-done"], ["prompt-perfect"]] },
  { lessons: ["2.3", "2.4"], missed: ["2.4"], flags: [["cards-saved", 3]] },
  { lessons: ["2.5", "2.6"], missed: ["2.5"], module: ["behind-the-wheel", 5], flags: [["fakes-found"]] },
  { labs: ["prompt-gym"], lessons: ["3.1"] },
];
const DAY_MS = 86_400_000;

export function sampleProgress(now: Date = new Date()): Progress {
  const start = new Date(now.getTime() - DAYS.length * DAY_MS);
  let p = migrate(emptyProgress(start));
  DAYS.forEach((day, i) => {
    const at = new Date(start.getTime() + (i + 1) * DAY_MS - 60_000);
    const add = (e: LearningEvent) => { p = applyEvent(p, e, at).next; };
    for (const lessonId of day.lessons ?? []) {
      const questions = ALL_LESSONS.find((l) => l.id === lessonId)?.check ?? [];
      questions.forEach((q, k) => {
        if (k === 0 && day.missed?.includes(lessonId)) add({ type: "answer", lessonId, questionId: q.id, correct: false });
        add({ type: "answer", lessonId, questionId: q.id, correct: true });
      });
      add({ type: "lessonDone", lessonId });
    }
    for (const labId of day.labs ?? []) add({ type: "lab", labId, goalReached: true });
    for (const [flag, value] of day.flags ?? []) add({ type: "flag", flag, value });
    if (day.module) add({ type: "moduleCheck", module: day.module[0], score: day.module[1], total: 5 });
  });
  const next = LESSONS.find((l) => !p.lessons[l.id]?.done)!;
  return { ...p, driverName: "Sample Student", lastVisited: { href: lessonHref(next.id), title: next.title } };
}
