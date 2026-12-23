"use client";
// components/home/Journey.tsx: the drive down the home page. A 3D stage stays put while the stops scroll over it, and the
// scroll position drives the car. The words are ordinary page content, so they work without the 3D. Visitors who prefer
// less motion, or whose browser has no WebGL, get a still picture behind each stop instead.
import { useEffect, useRef, useState } from "react";
import { prefersStill } from "@/components/road/Road";
import { STOPS } from "@/components/world/route";
import type { Trip } from "@/components/world/trip";
import { useProgress } from "@/lib/progress/store";
import { cx } from "@/lib/site";
import { Tour } from "@/components/guide/Tour";
import { useTour } from "@/components/guide/ride";
import { useLanes } from "./lanes";

/** Where the picture's middle sits: beside the card on a wide screen, above it on a phone. */
const WIDE = [0.19, 0.0] as const, TALL = [0, -0.2] as const, TALL_START = [0, 0.085] as const;

export function Journey({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<"poster" | "3d" | "still">("poster");
  const [here, setHere] = useState(0);
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), shade = useRef<HTMLDivElement>(null);
  const trip = useRef<Trip | null>(null), step = useTour((s) => s.step), touring = step !== null;
  const paint = useProgress((s) => s.progress.settings.paint), full = useProgress((s) => s.progress.stage === "full"), reduce = useProgress((s) => s.progress.settings.reduceMotion);

  useEffect(() => {
    const stops = [...root.current!.querySelectorAll<HTMLElement>("[data-stop]")];
    let gone = false, last = -1;
    /** Reads the scroll as a number of stops: 0 at the first, 1.5 halfway from the second to the third. */
    const read = () => {
      const eye = window.innerHeight / 2 + 34;
      const mids = stops.map((el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; });
      const next = mids.findIndex((m) => m > eye);
      const s = next < 0 ? stops.length - 1 : next === 0 ? 0 : next - 1 + (eye - mids[next - 1]) / (mids[next] - mids[next - 1]);
      if (Math.round(s) !== last) { setHere((last = Math.round(s))); useTour.setState({ hero: last === 0 && window.scrollY < window.innerHeight * 0.6 }); }
      if (shade.current) shade.current.style.opacity = useTour.getState().step !== null ? "0" : String(Math.max(0, 1 - s * 1.6)); // only the headline needs it
      const wide = window.innerWidth >= 1024;
      const [x, y] = wide ? WIDE : s < 0.5 && useTour.getState().step === null ? TALL_START : TALL;
      trip.current?.shift(x, y);
      trip.current?.go(s);
      return s;
    };
    const point = (e: PointerEvent) => e.pointerType === "mouse" && trip.current?.point((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    const still = () => { trip.current?.dispose(); trip.current = null; if (!gone) setView("still"); };
    const load = async () => {
      read();
      if (reduce || prefersStill()) return still();
      try {
        const { createTrip } = await import("@/components/world/trip");
        if (gone) return;
        const css = getComputedStyle(document.documentElement), { settings, stage } = useProgress.getState().progress;
        const made = await createTrip(canvas.current!, { tooSlow: still, paint: css.getPropertyValue(PAINT_VAR[settings.paint]).trim() });
        if (gone) return made.dispose();
        trip.current = made;
        made.paint(css.getPropertyValue(PAINT_VAR[settings.paint]).trim(), stage !== "full");
        const { odds } = useLanes.getState();
        made.say(odds);
        const s = read();
        made.go(s, true);
        const ms = made.settle(13);
        canvas.current!.dataset.ms = ms.toFixed(1);
        if (ms > 70) return still();
        made.start(s < 0.1);
        setView("3d");
      } catch {
        still(); // no WebGL here, or the 3D code never arrived
      }
    };
    const surface = canvas.current!;
    surface.addEventListener("webglcontextlost", still);
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    window.addEventListener("pointermove", point, { passive: true });
    const watch = useTour.subscribe((now, before) => { if ((now.step === null) !== (before.step === null)) read(); });
    if (window.location.hash === "#tour") useTour.getState().start();
    void load();
    return () => {
      gone = true;
      watch();
      surface.removeEventListener("webglcontextlost", still);
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      window.removeEventListener("pointermove", point);
      trip.current?.dispose();
      trip.current = null;
    };
  }, [reduce]);

  useEffect(() => { trip.current?.paint(getComputedStyle(document.documentElement).getPropertyValue(PAINT_VAR[paint]).trim(), !full); }, [paint, full, view]);
  useEffect(() => useLanes.subscribe((now, before) => {
    if (now.picked.id !== before.picked.id) trip.current?.take(now.picked.word);
    trip.current?.say(now.odds);
  }), []);

  return (
    <div ref={root} data-view={view} data-here={here} className="journey on-dark relative bg-asphalt text-on-dark">
      <div className={cx("sticky top-[var(--header-h)] h-[calc(100svh-var(--header-h))] overflow-hidden", touring && "z-20")}>
        <picture className={cx("absolute inset-0 transition-opacity duration-700", view === "3d" && "opacity-0")}>
          <source media="(max-width: 1023px)" srcSet={`/scenes/${STOPS[view === "still" ? here : 0].id}-tall.webp`} />
          { }
          <img src={`/scenes/${STOPS[view === "still" ? here : 0].id}.webp`} alt="" fetchPriority="high" className="h-full w-full object-cover" />
        </picture>
        <canvas ref={canvas} aria-hidden className={cx("absolute inset-0 h-full w-full transition-opacity duration-700", view !== "3d" && "opacity-0")} />
        <div ref={shade} aria-hidden className="absolute inset-0 transition-opacity duration-300 bg-[linear-gradient(180deg,rgb(16_19_27/0.86),rgb(16_19_27/0.5)_34%,transparent_52%)] lg:bg-[linear-gradient(90deg,rgb(16_19_27/0.9),rgb(16_19_27/0.72)_32%,transparent_60%)]" />
        <nav aria-label="Stops on this drive" className={cx("absolute right-5 top-1/2 z-20 hidden -translate-y-1/2", !touring && "lg:block")}>
          <ol className="relative grid gap-1 rounded-full bg-asphalt/85 px-1.5 py-3">
            <span aria-hidden className="absolute inset-y-6 left-1/2 w-[3px] -translate-x-1/2 bg-[linear-gradient(var(--bus-yellow)_0_8px,transparent_8px_14px)] bg-[length:3px_14px] opacity-70" />
            {STOPS.map((s, i) => (
              <li key={s.id} className="relative">
                <a href={`#${s.id}`} aria-current={here === i ? "step" : undefined} className="group grid h-9 w-9 place-items-center rounded-full text-on-dark no-underline">
                  <span aria-hidden className={cx("block rounded-full border-2 transition-all", here === i ? "h-5 w-5 border-asphalt bg-yellow" : i < here ? "h-3 w-3 border-asphalt bg-sign-white" : "h-3 w-3 border-on-dark-soft bg-asphalt group-hover:bg-on-dark-soft")} />
                  <span className={cx("absolute right-full mr-3 whitespace-nowrap rounded-md bg-asphalt px-3 py-1 text-sm font-semibold transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100", here === i ? "opacity-0 xl:opacity-100" : "opacity-0")}>{s.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {step !== null && <Tour step={step} />}
      </div>
      {/* During the tour the ordinary page steps back, so there is only one thing to read. */}
      <div inert={touring} className={cx("relative z-10 -mt-[calc(100svh-var(--header-h))]", touring && "invisible")}>{children}</div>
    </div>
  );
}
export const PAINT_VAR = { yellow: "--bus-yellow", green: "--guide-green", blue: "--route-blue", red: "--stop-red", white: "--white-sign", asphalt: "--asphalt-3" } as const;

/** One stop on the drive: a sign card standing beside the road. */
export function JourneyStop({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} data-stop aria-labelledby={`${id}-title`} className={cx("pointer-events-none relative flex min-h-[calc(100svh-var(--header-h))] scroll-mt-[var(--header-h)] items-end lg:items-center", className)}>
      <div className="container-road pb-6 lg:pb-0"><div className="pointer-events-auto lg:max-w-[31rem]">{children}</div></div>
    </section>
  );
}
