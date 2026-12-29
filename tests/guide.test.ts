// tests/guide.test.ts: checks Dot. What she says has to match the course, every page needs its own help, and "what's next?"
// has to give one sensible answer at every point.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ELECTIVES_META, LABS, LESSONS, MODULES, labHref, lessonHref } from "@/content/catalog";
import { WALKTHROUGH } from "@/content/walkthrough";
import { ALL_LESSONS } from "@/content/lessons";
import { ELECTIVES } from "@/content/electives";
import { FAQ, TOUR, helpFor } from "@/content/dot";
import { WELCOME } from "@/components/home/lanes";
import { STOPS } from "@/components/world/route";
import { emptyProgress, type Progress } from "@/lib/progress/model";
import { nextStop } from "@/lib/progress/next";
import { MILES, PASS_MARK } from "@/lib/progress/rules";

const now = "2027-01-04T12:00:00.000Z";
const done = { done: true, firstTryCorrect: 0, attempts: 0, answered: [], completedAt: now };
const make = (change: (p: Progress) => void) => { const p = emptyProgress(); change(p); return p; };
const finish = (p: Progress, ids: string[]) => ids.forEach((id) => { p.lessons[id] = { ...done }; });

describe("what's next", () => {
  it("sends a new visitor to Lesson 1.1", () => {
    expect(nextStop(emptyProgress())).toMatchObject({ kind: "first", href: lessonHref("1.1") });
  });
  it("goes back to a lesson that was opened but not finished, and names only that one", () => {
    const p = make((x) => { x.lastVisited = { href: lessonHref("1.5"), title: "1.5 How chatbots write" }; });
    expect(nextStop(p)).toMatchObject({ kind: "resume", title: "Lesson 1.5: How chatbots write" });
  });
  it("moves on once the last lesson is finished", () => {
    const p = make((x) => { finish(x, ["1.1"]); x.lastVisited = { href: lessonHref("1.1"), title: "" }; });
    expect(nextStop(p)).toMatchObject({ kind: "next", href: lessonHref("1.2") });
  });
  it("walks through the module check, three labs, both tests and the license, in that order", () => {
    const p = emptyProgress(), seen: string[] = [];
    finish(p, MODULES[0] && LESSONS.filter((l) => l.module === MODULES[0].slug).map((l) => l.id));
    seen.push(nextStop(p).href);
    finish(p, LESSONS.map((l) => l.id));
    for (const m of MODULES) p.moduleChecks[m.slug] = { passed: true, best: 5 };
    for (let i = 0; i < 3; i++) { seen.push(nextStop(p).href); p.labs[LABS[i].id] = { goalReached: true }; }
    seen.push(nextStop(p).href);
    p.roadTest = { score: 90, best: 90, takenAt: now, attempts: 1, passedAt: now };
    seen.push(nextStop(p).href);
    p.drive = { best: 12, attempts: 1, nights: {}, passedAt: now };
    seen.push(nextStop(p).href);
    expect(seen).toEqual(["/modules/under-the-hood/", ...LABS.slice(0, 3).map((l) => labHref(l.id)), "/road-test/", "/the-drive/", "/license/"]);
  });
});

describe("Wendy", () => {
  it("gives every lesson a unique opening and only guides activities that exist", () => {
    const pages = [...ALL_LESSONS, ...ELECTIVES];
    expect(Object.keys(WALKTHROUGH).sort()).toEqual(pages.map((l) => l.id).sort());
    const openings = new Set<string>();
    for (const page of pages) {
      const [read, practice] = WALKTHROUGH[page.id];
      expect(read.length).toBeGreaterThan(20);
      openings.add(read);
      expect(Boolean(practice)).toBe("yourTurn" in page);
      expect(page.check.length).toBeGreaterThan(0);
      for (const text of [read, practice]) if (text) expect(text.split(" ").length).toBeLessThanOrEqual(35);
    }
    expect(openings.size).toBe(pages.length);
  });
  const spoken = [...TOUR.flatMap((s) => [s.title, s.say, s.ask ?? "", ...(s.choices ?? []).flatMap((c) => [c.label, c.reply])]), ...FAQ.flatMap((f) => [f.ask, f.say])];
  it("stops only at places on the road, in the order the road visits them", () => {
    const at = TOUR.map((s) => STOPS.findIndex((x) => x.id === s.stop));
    expect(at).not.toContain(-1);
    expect(at).toEqual([...at].sort((a, b) => a - b));
  });
  it("gets the numbers right", () => {
    const all = spoken.join(" ");
    expect(all).toContain(`${PASS_MARK}% passes`);
    expect(all).toContain(`A lesson is ${MILES.lessonDone} miles and a lab is ${MILES.labDone}`);
    expect(all).toContain(`all ${LESSONS.length} lessons`);
    expect(WELCOME.lanes.map((l) => l.note)).toEqual([`${LABS.length} LABS`, `${LESSONS.length} LESSONS`, "2 TESTS"]);
  });
  it("keeps every line short enough to read in one breath, with no dashes", () => {
    for (const line of spoken) { expect(line.split(" ").length, line).toBeLessThanOrEqual(42); expect(line).not.toMatch(/[\u2013\u2014]/); }
  });
  it("has her own words for every page", () => {
    const pages = (fs.readdirSync("app", { recursive: true }) as string[]).filter((f) => path.basename(f) === "page.tsx" && !f.includes("[")).map((f) => `/${path.dirname(f).split(path.sep).join("/")}/`.replace("/./", "/"));
    const inner = [...LESSONS, ...ELECTIVES_META].map((l) => lessonHref(l.id)).concat(LABS.map((l) => labHref(l.id)), MODULES.map((m) => `/modules/${m.slug}/`));
    expect(pages.length).toBeGreaterThan(10);
    expect([...pages, ...inner].filter((p) => helpFor(p).what.startsWith("I don't know"))).toEqual([]);
  });
  it("says she is not an AI when asked", () => {
    expect(FAQ.find((f) => f.ask === "Are you an AI?")!.say).toMatch(/^No\. /);
  });
});
