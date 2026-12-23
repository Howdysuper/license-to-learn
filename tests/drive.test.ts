// tests/drive.test.ts: The Drive has to reward good habits and nothing else. No strategy that skips thinking may pass.
import { describe, expect, it } from "vitest";
import { TUESDAY } from "@/content/drive/tuesday";
import { THURSDAY } from "@/content/drive/thursday";
import { START, actions, clock, diary, formItems, play, score, step, type DriveEvent, type Night } from "@/lib/drive/engine";
import { seeded } from "@/lib/labs/ngram";

const NIGHTS = [TUESDAY, THURSDAY];
const ask = (n: Night, stop: "writing" | "study", kind: string) => n[stop].options.find((o) => o.kind === kind)!.id;

function perfect(n: Night): DriveEvent[] {
  const [w, s] = [ask(n, "writing", "inside"), ask(n, "study", "inside")];
  return [
    { t: "policy" },
    ...n.writing.reading.filter((f) => f.useful).map((f): DriveEvent => ({ t: "mark", id: f.id })),
    { t: "ask", stop: "writing", id: w }, { t: "next" },
    { t: "ask", stop: "study", id: s }, { t: "next" },
    ...n.message.parts.filter((p) => p.kind === "private").map((p): DriveEvent => ({ t: "cover", id: p.id })),
    { t: "send" }, { t: "next" },
    ...n.sources.items.flatMap((x): DriveEvent[] => [{ t: "lookup", id: x.id }, { t: "source", id: x.id, keep: x.kind === "real" }]),
    { t: "next" },
    ...[`writing:${w}`, `study:${s}`, "sources"].map((id): DriveEvent => ({ t: "tick", id })),
    { t: "submit" },
  ];
}
/** Plays to the end, letting `pick` choose from the actions on screen. */
function run(n: Night, pick: (list: DriveEvent[]) => DriveEvent): DriveEvent[] {
  let s = START;
  const log: DriveEvent[] = [];
  while (s.stop !== "morning") {
    if (log.length > 3000) throw new Error(`stuck at ${s.stop}`);
    const e = pick(actions(n, s));
    log.push(e);
    s = step(n, s, e);
  }
  return log;
}
const without = (log: DriveEvent[], drop: (e: DriveEvent) => boolean) => log.filter((e) => !drop(e));

describe.each(NIGHTS)("$title", (n) => {
  it("scores 12 on the perfect route", () => {
    const r = score(n, perfect(n));
    expect(r).toMatchObject({ total: 12, crashes: [], passed: true });
    expect(r.scenes).toHaveLength(4);
  });
  it("fails a student who always takes the first option", () => {
    const r = score(n, run(n, (list) => list[0]));
    expect(r.passed).toBe(false);
    expect(r.crashes).toContain("protect");
  });
  it("lets under 2% of 10,000 random plays pass, and every one reaches the morning", () => {
    const rand = seeded(2027);
    let passed = 0;
    for (let i = 0; i < 10_000; i++) if (score(n, run(n, (list) => list[Math.floor(rand() * list.length)])).passed) passed++;
    expect(passed).toBeLessThan(200);
  });
  it("gives one point, not two, for good habits that come too late", () => {
    const log = perfect(n);
    const late = [...without(log, (e) => e.t === "policy" || e.t === "mark")];
    const at = late.findIndex((e) => e.t === "ask") + 1;
    late.splice(at, 0, ...log.filter((e) => e.t === "policy" || e.t === "mark"));
    expect(score(n, late).points).toMatchObject({ rule: 1, think: 1 });
  });
  it("crashes if one private detail goes out, whatever the total", () => {
    const id = n.message.parts.find((p) => p.kind === "private")!.id;
    const r = score(n, without(perfect(n), (e) => e.t === "cover" && e.id === id));
    expect(r).toMatchObject({ total: 10, crashes: ["protect"], passed: false });
  });
  it("crashes if banned help is hidden, but not if it is admitted", () => {
    const banned = ask(n, "writing", "breaks");
    const good = ask(n, "writing", "inside");
    const broke = perfect(n).map((e): DriveEvent => (e.t === "ask" && e.stop === "writing" ? { ...e, id: banned } : e));
    expect(score(n, without(broke, (e) => e.t === "tick" && e.id === `writing:${good}`)).crashes).toEqual(["truth"]);
    const honest = broke.map((e): DriveEvent => (e.t === "tick" && e.id === `writing:${good}` ? { ...e, id: `writing:${banned}` } : e));
    expect(score(n, honest)).toMatchObject({ crashes: [], points: { help: 0, truth: 2 } });
  });
  it("gives nothing for ticking every box, and no full marks for guessing at sources", () => {
    const all = [...without(perfect(n), (e) => e.t === "tick" || e.t === "submit"), ...formItems(n).map((f): DriveEvent => ({ t: "tick", id: f.id })), { t: "submit" } as DriveEvent];
    expect(score(n, all).points.truth).toBe(0);
    expect(score(n, without(perfect(n), (e) => e.t === "lookup")).points.check).toBe(1);
  });
  it("lets a student do the writing and studying with no AI at all", () => {
    const [w, s] = [ask(n, "writing", "inside"), ask(n, "study", "inside")];
    const own = without(perfect(n), (e) => e.t === "tick" && e.id !== "sources").map((e): DriveEvent => (e.t === "ask" && (e.id === w || e.id === s) ? { ...e, id: "own" } : e));
    expect(score(n, own).total).toBe(12);
  });
  it("is set up properly: two useful facts, three private details, one source of each kind", () => {
    expect(n.writing.reading.filter((f) => f.useful)).toHaveLength(2);
    expect(n.message.parts.filter((p) => p.kind === "private")).toHaveLength(3);
    expect(n.sources.items.map((x) => x.kind).sort()).toEqual(["fake", "misquoted", "real"]);
    expect(n.writing.options[0].kind).toBe("breaks");
  });
  it("keeps the clock moving forward and before midnight", () => {
    const log = perfect(n);
    const mins = log.map((_, i) => clock(n, log.slice(0, i + 1))).map((c) => { const [h, m] = c.split(/[: ]/).map(Number); return h * 60 + m; });
    expect([...mins].sort((a, b) => a - b)).toEqual(mins);
    expect(mins.at(-1)).toBeLessThan(12 * 60);
    expect(diary(n, log).length).toBeGreaterThan(5);
    expect(play(n, log).stop).toBe("morning");
  });
});

it("changes the rules between nights, so memorizing one night doesn't pass the other", () => {
  const allowed = (n: Night) => n.writing.options.filter((o) => o.kind === "inside").map((o) => o.id);
  expect(allowed(TUESDAY)).not.toEqual(allowed(THURSDAY));
  expect(TUESDAY.sources.items.findIndex((x) => x.kind === "real")).not.toBe(THURSDAY.sources.items.findIndex((x) => x.kind === "real"));
});
