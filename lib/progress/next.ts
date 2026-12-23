// lib/progress/next.ts: answers one question everywhere on the site: "what should I do now?" The home page, the Garage and Dot
// all ask here, so they always give the same answer. The order follows computeStage in rules.ts.
import { ELECTIVES_META, LABS, LESSONS, MODULES, labHref, lessonHref, lessonsIn } from "@/content/catalog";
import { labsCompleted, PASS_MARK } from "./rules";
import type { Progress } from "./model";

export type NextStop = { /** first: never studied here. resume: opened but not finished. next: anything else. */ kind: "first" | "resume" | "next"; href: string; title: string; minutes?: number };

export function nextStop(p: Progress): NextStop {
  const started = Object.keys(p.lessons).length > 0 || Object.keys(p.labs).length > 0 || !!p.lastVisited;
  if (!started) return { kind: "first", href: lessonHref("1.1"), title: "Lesson 1.1: What counts as AI?", minutes: LESSONS[0].minutes };

  const at = p.lastVisited?.href;
  const lesson = [...LESSONS, ...ELECTIVES_META].find((l) => lessonHref(l.id) === at);
  if (lesson && !p.lessons[lesson.id]?.done) return { kind: "resume", href: at!, title: `Lesson ${lesson.id}: ${lesson.title}`, minutes: lesson.minutes };
  const lab = LABS.find((l) => labHref(l.id) === at);
  if (lab && !p.labs[lab.id]?.goalReached) return { kind: "resume", href: at!, title: `Lab: ${lab.title}`, minutes: lab.minutes };

  for (const m of MODULES) {
    const open = lessonsIn(m.slug).find((l) => !p.lessons[l.id]?.done);
    if (open) return { kind: "next", href: lessonHref(open.id), title: `Lesson ${open.id}: ${open.title}`, minutes: open.minutes };
    if (!p.moduleChecks[m.slug]?.passed) return { kind: "next", href: `/modules/${m.slug}/`, title: `Module ${m.number} check` };
  }
  const untried = LABS.find((l) => !p.labs[l.id]?.goalReached);
  if (untried && labsCompleted(p) < 3) return { kind: "next", href: labHref(untried.id), title: `Lab: ${untried.title}`, minutes: untried.minutes };
  if ((p.roadTest?.best ?? 0) < PASS_MARK) return { kind: "next", href: "/road-test/", title: "The Road Test" };
  if (!p.drive?.passedAt) return { kind: "next", href: "/the-drive/", title: "The Drive" };
  return { kind: "next", href: "/license/", title: "Your AI License" };
}
