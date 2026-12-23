// tests/world.test.tsx: checks the plan behind the 3D (where the road goes, what time it is, which pictures stand in when 3D is
// off). None of this needs a graphics card, so a mistake shows up here before anyone sees it on the road.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { BADGES } from "@/content/badges";
import { MODULES } from "@/content/catalog";
import { moodAt } from "@/components/world/mood";
import { FROM, STOPS, TO, bend, half, lane, rise, tripAt } from "@/components/world/route";
import { emptyProgress, PAINTS } from "@/lib/progress/model";
import { STOPS as DESK } from "@/lib/drive/engine";

const steps = Array.from({ length: 701 }, (_, i) => i / 100); // the whole drive, a hundredth of a stop at a time

describe("the drive down the home page", () => {
  it("visits the parts of the course in the order they are taught", () => {
    const ids = STOPS.map((s) => s.id);
    expect(ids.filter((id) => MODULES.some((m) => m.slug === id))).toEqual(MODULES.map((m) => m.slug));
    const page = fs.readFileSync("app/page.tsx", "utf8");
    const written = ["start", "why", ...MODULES.map((m) => m.slug), ...[...page.matchAll(/<JourneyStop id="([a-z-]+)"/g)].map((m) => m[1]).filter((id) => id !== "why")];
    expect(written).toEqual(ids);
  });
  it("parks exactly at each stop and never rolls backward", () => {
    for (const tall of [0, 1]) {
      STOPS.forEach((s, i) => { const now = tripAt(i, tall); expect(now.d).toBeCloseTo(s.at, 6); expect(now.time).toBeCloseTo(s.time, 6); expect(now.moving).toBeCloseTo(0, 6); });
      const trip = steps.map((s) => tripAt(s, tall));
      trip.slice(1).forEach((now, i) => { expect(now.d).toBeGreaterThanOrEqual(trip[i].d); expect(now.time).toBeGreaterThanOrEqual(trip[i].time); });
    }
  });
  it("moves the camera smoothly, with no jump anywhere", () => {
    for (const tall of [0, 0.5, 1]) {
      const trip = steps.map((s) => tripAt(s, tall));
      trip.slice(1).forEach((now, i) => {
        for (const k of ["eye", "look"] as const) now[k].forEach((v, axis) => expect(Math.abs(v - trip[i][k][axis])).toBeLessThan(0.75));
        expect(Math.abs(now.fov - trip[i].fov)).toBeLessThan(0.5);
      });
    }
  });
  it("keeps the road smooth and the car inside its lane", () => {
    for (let d = FROM + 1; d < TO; d++) {
      expect(Math.abs(bend(d) - bend(d - 1))).toBeLessThan(0.45);
      expect(Math.abs(rise(d) - rise(d - 1))).toBeLessThan(0.12);
      expect(Math.abs(lane(d)) + 1).toBeLessThan(half(d)); // the car is about 2 metres wide
    }
  });
  it("turns the lamps off after dawn, then only gets darker", () => {
    const lamps = steps.map((s) => moodAt(tripAt(s, 0).time).lamps), noon = lamps.indexOf(Math.min(...lamps));
    expect(lamps[noon]).toBeLessThan(0.05);
    lamps.slice(noon + 1).forEach((n, i) => expect(n).toBeGreaterThanOrEqual(lamps[noon + i] - 1e-9));
    expect(lamps.at(-1)).toBeGreaterThan(0.9);
  });
});

describe("the pictures behind the 3D", () => {
  const has = (name: string) => fs.existsSync(`public/scenes/${name}.webp`);
  it("has a wide and a tall picture for every stop, for visitors without 3D", () => {
    expect(STOPS.flatMap((s) => [s.id, `${s.id}-tall`]).filter((name) => !has(name))).toEqual([]);
  });
  it("has every page header, the garage and each hour of the night", () => {
    const head = fs.readFileSync("components/site/PageHead.tsx", "utf8").match(/type Scene = ([^;]+);/)![1];
    const names = [...[...head.matchAll(/"([a-z-]+)"/g)].map((m) => `band-${m[1]}`), "garage", "school-band", ...DESK.map((_, i) => `street-${i}`)];
    expect(names.length).toBeGreaterThan(18);
    expect(names.filter((name) => !has(name))).toEqual([]);
  });
  it("keeps every picture small enough to load fast", () => {
    for (const f of fs.readdirSync("public/scenes")) expect(fs.statSync(`public/scenes/${f}`).size, f).toBeLessThan(220_000);
  });
});

describe("the garage", () => {
  it("starts with a paint that exists and has a wall spot for every badge", () => {
    expect(PAINTS).toContain(emptyProgress().settings.paint);
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
    expect(BADGES.length % 8).toBe(0); // eight across, with no gap at the end
  });
});
