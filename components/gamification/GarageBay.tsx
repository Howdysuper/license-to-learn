"use client";
// components/gamification/GarageBay.tsx: the top of the Garage. Your car in 3D, your miles, and a paint shop. The color you
// pick is saved with your progress and is the car you drive on the home page. Without 3D you get a picture and the same controls.
import { useEffect, useRef, useState } from "react";
import { Award, Flame, Lightbulb } from "lucide-react";
import { BADGES } from "@/content/badges";
import { PAINT_VAR } from "@/components/home/Journey";
import { prefersStill } from "@/components/road/Road";
import type { Bay } from "@/components/world/bay";
import { PAINTS, type PaintName } from "@/lib/progress/model";
import { STAGE_INFO, liveStreak } from "@/lib/progress/rules";
import { useProgress } from "@/lib/progress/store";
import { cx } from "@/lib/site";
import { Odometer } from "./Odometer";

const NAMES: Record<PaintName, string> = { yellow: "School bus yellow", green: "Guide sign green", blue: "Route blue", red: "Stop sign red", white: "Sign white", asphalt: "Asphalt gray" };
const colorOf = (name: PaintName) => getComputedStyle(document.documentElement).getPropertyValue(PAINT_VAR[name]).trim();

export function GarageBay() {
  const p = useProgress((s) => s.progress), update = useProgress((s) => s.update);
  const canvas = useRef<HTMLCanvasElement>(null), bay = useRef<Bay | null>(null);
  const [view, setView] = useState<"poster" | "3d">("poster");
  const [dark, setDark] = useState(false);
  const paint = p.settings.paint, full = p.stage === "full", reduce = p.settings.reduceMotion;

  useEffect(() => {
    let gone = false;
    const surface = canvas.current!;
    const stop = () => { bay.current?.dispose(); bay.current = null; if (!gone) setView("poster"); };
    const place = () => { const wide = window.innerWidth >= 1024; bay.current?.shift(wide ? 0.17 : 0, wide ? 0.02 : -0.12); };
    const load = async () => {
      if (reduce || prefersStill()) return;
      try {
        const { createBay } = await import("@/components/world/bay");
        if (gone) return;
        const made = await createBay(surface, BADGES, stop), now = useProgress.getState().progress;
        if (gone) return made.dispose();
        bay.current = made;
        made.paint(colorOf(now.settings.paint), now.stage !== "full");
        place();
        if (made.settle(13) > 70) return stop();
        made.start();
        setView("3d");
      } catch {
        stop(); // no 3D here; the picture is already showing
      }
    };
    surface.addEventListener("webglcontextlost", stop);
    window.addEventListener("resize", place);
    void load();
    return () => {
      gone = true;
      surface.removeEventListener("webglcontextlost", stop);
      window.removeEventListener("resize", place);
      bay.current?.dispose();
      bay.current = null;
    };
  }, [reduce]);
  useEffect(() => { bay.current?.paint(colorOf(paint), !full); }, [paint, full, view]);
  useEffect(() => { bay.current?.badges(new Set(p.badges.map((b) => b.id))); }, [p.badges, view]);
  useEffect(() => { bay.current?.lights(dark); }, [dark, view]);

  return (
    <header className="on-dark relative isolate overflow-hidden bg-asphalt text-on-dark">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/scenes/garage.webp" alt="" fetchPriority="high" className={cx("absolute inset-0 -z-10 h-full w-full object-cover object-[60%_50%] transition-opacity duration-700", view === "3d" && "opacity-0")} />
      <canvas ref={canvas} aria-hidden className={cx("absolute inset-0 -z-10 h-full w-full transition-opacity duration-700", view !== "3d" && "opacity-0")} />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(16_19_27/0.86),rgb(16_19_27/0.25)_38%,transparent_55%,rgb(16_19_27/0.8))] lg:bg-[linear-gradient(90deg,rgb(16_19_27/0.93),rgb(16_19_27/0.74)_30%,transparent_56%)]" />
      <div className="container-road pointer-events-none flex min-h-[min(44rem,calc(100svh-var(--header-h)))] flex-col justify-between gap-64 py-8 lg:grid lg:grid-cols-[minmax(0,27rem)_1fr] lg:items-center lg:gap-8 lg:py-10">
        <div>
          <h1 className="text-[clamp(2.8rem,6.5vw,5rem)] font-black leading-[0.95]">My progress</h1>
          <p className="mt-3 text-xl">{p.stage === "student" ? "You are a" : "You have a"} <strong className="text-yellow">{STAGE_INFO[p.stage].name}</strong>.</p>
          <p className="mt-1 max-w-[40ch] text-on-dark-soft">{STAGE_INFO[p.stage].next}</p>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <Odometer value={p.miles} />
            <p className="flex items-center gap-2 text-lg font-semibold"><Flame size={22} className="text-yellow" aria-hidden /> {liveStreak(p, new Date())}-day drive</p>
            <p className="flex items-center gap-2 text-lg font-semibold"><Award size={22} className="text-yellow" aria-hidden /> {p.badges.length} of {BADGES.length} badges</p>
          </div>
        </div>
        <div className="pointer-events-auto rounded-xl bg-asphalt/90 p-4 lg:col-start-1 lg:row-start-2 lg:self-end">
          <fieldset>
            <legend className="text-sm text-on-dark-soft">Paint: <strong className="text-on-dark">{NAMES[paint]}</strong></legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {PAINTS.map((name) => (
                <label key={name} title={NAMES[name]} className="relative grid h-11 w-11 cursor-pointer place-items-center rounded-full border-2 border-transparent has-[:checked]:border-on-dark has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-yellow">
                  <input type="radio" name="paint" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" checked={paint === name} onChange={() => update((x) => ({ ...x, settings: { ...x.settings, paint: name } }))} aria-label={NAMES[name]} />
                  <span aria-hidden className="block h-8 w-8 rounded-full border border-rule-dark" style={{ background: `var(${PAINT_VAR[name]})` }} />
                </label>
              ))}
            </div>
          </fieldset>
          {view === "3d" && (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <button type="button" aria-pressed={dark} onClick={() => setDark((d) => !d)} className={cx("btn btn-sm min-h-11", dark ? "btn-yellow" : "btn-ghost-dark")}><Lightbulb size={17} aria-hidden /> {dark ? "Shop lights on" : "Headlights"}</button>
              <p className="text-sm text-on-dark-soft">Drag the car to spin it.</p>
            </div>
          )}
          {full && <p className="mt-3 text-sm text-on-dark-soft">You&apos;re licensed, so the student driver sign came off your roof.</p>}
        </div>
      </div>
      <div className="lane-line" aria-hidden />
    </header>
  );
}
