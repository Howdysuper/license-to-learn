// tests/road.test.tsx: checks the replay, the fork and the look. The pictures only draw what these functions return, so if
// the numbers are right here, the flat road and the 3D road are both right.
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CORPUS } from "@/content/corpus";
import { LABS } from "@/content/catalog";
import { THURSDAY } from "@/content/drive/thursday";
import { TUESDAY } from "@/content/drive/tuesday";
import { BiasLab } from "@/components/labs/BiasLab";
import { BreakModel } from "@/components/labs/BreakModel";
import { Explain } from "@/components/labs/LabShell";
import { NextWordLab } from "@/components/labs/NextWordLab";
import { PromptGym } from "@/components/labs/PromptGym";
import { SpotFakeLab } from "@/components/labs/SpotFake";
import { TeachMachine } from "@/components/labs/TeachMachine";
import { FlatNight } from "@/components/road/FlatNight";
import { TRUNK, toLanes } from "@/components/road/lanes";
import { DAWN, LENGTH, frame, shine, tell } from "@/components/road/story";
import { START, actions, play, score, step, type DriveEvent } from "@/lib/drive/engine";
import { applyTemperature, buildModel, nextProbs, seeded } from "@/lib/labs/ngram";

/** Presses random buttons until the night is over. */
function randomNight(night: typeof TUESDAY, rand: () => number) {
  const log: DriveEvent[] = [];
  let s = START;
  while (s.stop !== "morning") {
    const all = actions(night, s);
    const e = all[Math.floor(rand() * all.length)];
    log.push(e);
    s = step(night, s, e);
  }
  return log;
}

describe("the replay", () => {
  it("lights each sign by its score and nothing else", () => {
    const rand = seeded(7);
    for (let n = 0; n < 200; n++) {
      const night = n % 2 ? THURSDAY : TUESDAY;
      const log = randomNight(night, rand);
      const result = score(night, log);
      const story = tell(night, log, result);
      expect(story.signs.map((s) => s.points)).toEqual(Object.values(result.points));
      const end = frame(story, DAWN); // the last moment of the night
      story.signs.forEach((s, i) => expect(end.light[i]).toBe(s.points ? 1 : 0));
      expect(frame(story, 1).light).toEqual([1, 1, 1, 1, 1, 1]);
    }
  });
  it("keeps a sign lit once it is lit, and lights a late one later", () => {
    for (const p of [0, 1, 2] as const) for (let left = 40; left > -40; left--) expect(shine(p, left - 1)).toBeGreaterThanOrEqual(shine(p, left));
    expect(shine(2, 15)).toBe(1);
    expect(shine(1, 15)).toBe(0);
    expect(shine(1, 6)).toBe(1);
    expect(shine(0, 0)).toBe(0);
  });
  it("never names a missed sign until morning, and names it with high beams on", () => {
    const log: DriveEvent[] = [{ t: "ask", stop: "writing", id: TUESDAY.writing.options[0].id }, { t: "next" }, { t: "ask", stop: "study", id: TUESDAY.study.options[0].id }, { t: "next" }, { t: "send" }, { t: "next" }, ...TUESDAY.sources.items.map((x): DriveEvent => ({ t: "source", id: x.id, keep: true })), { t: "next" }, { t: "submit" }];
    const story = tell(TUESDAY, log, score(TUESDAY, log));
    const said = (beams: boolean) => new Set(Array.from({ length: 400 }, (_, i) => frame(story, i / 400, beams).caption?.text).filter(Boolean) as string[]);
    for (const s of story.signs.filter((x) => x.points === 0)) {
      expect([...said(false)].some((text) => text.includes(s.sign) || text.includes(s.line))).toBe(false);
      expect([...said(true)].some((text) => text.includes(s.sign) && text.includes(s.line))).toBe(true);
    }
    expect([...said(false)]).toContain("Every sign was there all night.");
  });
  it("runs the clock forward and lets the houses go dark", () => {
    const rand = seeded(3);
    const minutes = (time: string) => Number(time.split(":")[0]) * 60 + Number(time.split(":")[1].slice(0, 2));
    for (let n = 0; n < 200; n++) {
      const log = randomNight(TUESDAY, rand);
      const story = tell(TUESDAY, log, score(TUESDAY, log));
      const times = story.signs.map((s) => minutes(s.time));
      expect(times).toEqual([...times].sort((a, b) => a - b));
      const awake = Array.from({ length: 50 }, (_, i) => frame(story, (i / 50) * DAWN).awake);
      expect(awake).toEqual([...awake].sort((a, b) => b - a));
    }
    expect(play(TUESDAY, []).stop).toBe("writing");
  });
  it("tells the same story in the flat picture", () => {
    const log = randomNight(THURSDAY, seeded(11));
    const story = tell(THURSDAY, log, score(THURSDAY, log));
    const html = renderToStaticMarkup(<FlatNight story={story} now={frame(story, 1)} highBeams={false} aspect={2.4} />);
    for (const s of story.signs) expect(html).toContain(`>${s.sign}<`);
    expect((html.match(/>(SEEN|LATE|MISSED)</g) ?? []).length).toBe(6);
    expect(frame(story, DAWN).distance).toBe(LENGTH);
  });
});

describe("the fork", () => {
  const model = buildModel(CORPUS);
  const starts = ["The light turned", "The chatbot made up a", "The answer to the question is on page", "zebra", "The"];
  it("gives every road exactly its share of the width, at every temperature", () => {
    for (const text of starts) for (let t = 0; t <= 20; t++) for (const max of [3, 5]) {
      const odds = applyTemperature(nextProbs(model, text).probs, t / 10);
      const lanes = toLanes(odds, max);
      expect(lanes.reduce((sum, l) => sum + l.width, 0)).toBeCloseTo(TRUNK, 6);
      for (const l of lanes) expect(l.width / TRUNK).toBeCloseTo(l.rest ? l.rest.reduce((a, x) => a + x.p, 0) : odds.find((x) => x.word === l.word)!.p, 9);
      // side by side: no gaps and no overlaps where the roads leave the trunk
      const row = [...lanes].sort((a, b) => a.place - b.place);
      expect(row.map((l) => l.place)).toEqual(row.map((_, i) => i));
      row.slice(1).forEach((l, i) => expect(l.start - l.width / 2).toBeCloseTo(row[i].start + row[i].width / 2, 6));
    }
  });
  it("draws the roads in Lesson 1.5 at their exact share too", () => {
    const source = fs.readFileSync("components/lesson/Diagram.tsx", "utf8");
    expect(source).toContain("strokeWidth={f.pct * ROAD}");
  });
});

describe("the labs", () => {
  const PAGES: Record<(typeof LABS)[number]["id"], React.ComponentType> = { "teach-a-machine": TeachMachine, "break-the-model": BreakModel, "next-word": NextWordLab, "spot-the-fake": SpotFakeLab, "prompt-gym": PromptGym, "bias-lab": BiasLab };
  it.each(LABS.map((l) => l.id))("%s keeps its explanation closed until the goal is reached", (id) => {
    const Lab = PAGES[id];
    const html = renderToStaticMarkup(<Lab />);
    expect(html).toContain("Finish the lab to open this.");
    expect(html).not.toContain("reflect-h"); // the reflection question can give the result away too
    // The first sentences of each explanation, read from the lab's own code, must not be on the page.
    const file = { "teach-a-machine": "TeachMachine", "break-the-model": "BreakModel", "next-word": "NextWordLab", "spot-the-fake": "SpotFake", "prompt-gym": "PromptGym", "bias-lab": "BiasLab" }[id];
    const source = fs.readFileSync(`components/labs/${file}.tsx`, "utf8");
    const explain = source.slice(source.indexOf("explain={"), source.indexOf("</>", source.indexOf("explain={")));
    const phrases = [...explain.matchAll(/>([^<{&]{25,})/g)].map((m) => m[1].trim());
    expect(phrases.length).toBeGreaterThan(1);
    for (const p of phrases) expect(html).not.toContain(p);
  });
  it("opens the explanation once the goal is reached", () => {
    expect(renderToStaticMarkup(<Explain open>Because.</Explain>)).toContain("Because.");
    expect(renderToStaticMarkup(<Explain open={false}>Because.</Explain>)).not.toContain("Because.");
    // Someone who is stuck has a way in, and is told that it does not count as finishing.
    const stuck = renderToStaticMarkup(<Explain open={false} onStuck={() => undefined}>Because.</Explain>);
    expect(stuck).toContain("Open it now");
    expect(stuck).toContain("finish the lab for the miles");
    expect(stuck).not.toContain("Because.");
  });
});

describe("the look", () => {
  const files = ["app", "components", "lib", "content"].flatMap((dir) => (fs.readdirSync(dir, { recursive: true }) as string[]).filter((f) => /\.(tsx?|css)$/.test(f)).map((f) => path.join(dir, f)));
  const code = files.map((f) => [f, fs.readFileSync(f, "utf8")] as const);
  const css = fs.readFileSync("app/globals.css", "utf8");
  it("defines every CSS variable it uses", () => {
    const defined = new Set(code.flatMap(([, s]) => [...s.matchAll(/["'\s{;[](--[a-z0-9-]+)["']?\s*:/g), ...s.matchAll(/variable: "(--[a-z0-9-]+)"/g), ...s.matchAll(/\["(--[a-z0-9-]+)" as string\]/g)].map((m) => m[1])));
    const missing = code.flatMap(([f, s]) => [...s.matchAll(/var\((--[a-z0-9-]+)/g)].filter((m) => !defined.has(m[1])).map((m) => `${f}: ${m[1]}`));
    expect(missing).toEqual([]);
  });
  it("defines every color class it uses", () => {
    const colors = [...css.matchAll(/--color-([a-z0-9-]+):/g)].map((m) => m[1]);
    const words = "asphalt|paper|green|yellow|blue|red|gray|ink|on-dark|rule|sign|white|brown";
    const used = code.filter(([f]) => f.endsWith("x")).flatMap(([f, s]) => [...s.matchAll(new RegExp(`(?<![\\w-])(?:bg|text|border|border-[tblrxy]|fill|stroke|outline|ring|accent|decoration)-((?:${words})(?:-[a-z0-9]+)*)(?![\\w-])`, "g"))].map((m) => [f, m[1]] as const));
    expect(used.filter(([, name]) => !colors.includes(name)).map(([f, name]) => `${f}: ${name}`)).toEqual([]);
    expect(used.length).toBeGreaterThan(100);
  });
  it("uses the same starting temperature for the word engine everywhere", () => {
    expect(fs.readFileSync("components/labs/useNextWord.ts", "utf8")).toContain("setTemp] = useState(1)");
  });
});
