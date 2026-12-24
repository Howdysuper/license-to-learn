// tests/sample.test.ts: the sample student is made by the real rules, says what the banner says, and never touches a real save.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { dueReviews, labsCompleted, lessonsDone } from "@/lib/progress/rules";
import { emptyProgress, MODULE_LESSONS, parseProgress, STORAGE_KEY } from "@/lib/progress/model";
import { sampleProgress } from "@/lib/progress/sample";
import { nextStop } from "@/lib/progress/next";
import { useProgress } from "@/lib/progress/store";

const NOW = new Date(2027, 0, 6, 15, 0, 0);

describe("the sample student", () => {
  const p = sampleProgress(NOW);
  it("matches what the banner says", () => {
    expect(lessonsDone(p, Object.values(MODULE_LESSONS).flat())).toBe(13);
    expect(p.stage).toBe("provisional");
  });
  it("fills every part of the Garage", () => {
    expect(labsCompleted(p)).toBe(3);
    expect(p.badges.length).toBeGreaterThan(8);
    expect(dueReviews(p, NOW).length).toBeGreaterThan(0);
    expect(p.streak.current).toBeGreaterThan(3);
    expect(nextStop(p)).toMatchObject({ kind: "resume", title: "Lesson 3.2: Disclose and cite AI" });
  });
  it("is a valid save, like any other", () => expect(parseProgress(p)).toEqual(p));
});

describe("looking at the sample", () => {
  const saved = new Map<string, string>();
  beforeEach(() => {
    saved.clear();
    vi.stubGlobal("localStorage", { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => void saved.set(k, v) });
    useProgress.setState({ progress: emptyProgress(NOW), mine: null, hydrated: true });
  });
  it("saves nothing, and gives your own progress back", async () => {
    useProgress.getState().dispatch({ type: "lessonDone", lessonId: "1.1" });
    const before = saved.get(STORAGE_KEY), mine = useProgress.getState().progress;
    await useProgress.getState().showSample();
    expect(useProgress.getState().progress.miles).toBeGreaterThan(mine.miles);
    useProgress.getState().dispatch({ type: "lessonDone", lessonId: "3.2" });
    expect(saved.get(STORAGE_KEY)).toBe(before);
    useProgress.getState().hideSample();
    expect(useProgress.getState().progress).toEqual(mine);
  });
  it("keeps a color or reading setting you change while you look", async () => {
    await useProgress.getState().showSample();
    useProgress.getState().update((x) => ({ ...x, settings: { ...x.settings, textScale: 1.3 } }));
    useProgress.getState().hideSample();
    expect(useProgress.getState().progress.settings.textScale).toBe(1.3);
  });
  it("starting over leaves the sample first", async () => {
    await useProgress.getState().showSample();
    useProgress.getState().reset();
    expect(useProgress.getState().mine).toBeNull();
    expect(JSON.parse(saved.get(STORAGE_KEY)!).miles).toBe(0);
  });
});
