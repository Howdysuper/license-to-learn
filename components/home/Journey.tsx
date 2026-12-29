"use client";
// components/home/Journey.tsx: the drive down the home page. A stage stays put while the stops scroll over it, and the scroll
// position drives the car. The words are ordinary page content, so they work without any picture. Visitors who prefer less
// motion get a still picture behind each stop. Everyone else gets the 3D road; if their browser has no WebGL, or it is too
// slow, a moving flat drive (components/home/flatDrive.ts) takes over and follows the same route. It starts at once, so the
// page never shows a frozen frame while the 3D loads.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useStored } from "@/lib/useStored";
import { STOPS } from "@/components/world/route";
import type { Trip } from "@/components/world/trip";
import { useProgress } from "@/lib/progress/store";
import { cx } from "@/lib/site";
import { Tour } from "@/components/guide/Tour";
import { useTour } from "@/components/guide/ride";
import { useLanes } from "./lanes";
import { createFlatDrive, type FlatDrive } from "./flatDrive";

/** Where the picture's middle sits: beside the card on a wide screen, above it on a phone. */
const WIDE = [0.215, -0.04] as const, TALL_START = [0, 0.085] as const;
const media = () => matchMedia("(prefers-reduced-motion: reduce)");
function onMotionChange(notify: () => void) {
  const query = media();
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}
/** poster: first paint, before any script runs. flat: the moving 2D drive. 3d: the WebGL road. still: a picture only (reduced motion). */
type View = "poster" | "3d" | "flat" | "still";

export function Journey({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<View>("poster");
  const [choice, setChoice] = useStored("ltl.driving");
  const [here, setHere] = useState(0);
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), flatCanvas = useRef<HTMLCanvasElement>(null), shade = useRef<HTMLDivElement>(null);
  const trip = useRef<Trip | null>(null), flat = useRef<FlatDrive | null>(null);
  const step = useTour((s) => s.step), touring = step !== null;
  const paint = useProgress((s) => s.progress.settings.paint), full = useProgress((s) => s.progress.stage === "full"), reduce = useProgress((s) => s.progress.settings.reduceMotion);

  const systemStill = useSyncExternalStore(onMotionChange, () => media().matches, () => true);
  const paused = reduce || choice === "off" || (systemStill && choice !== "on");
  useEffect(() => {
    const stops = [...root.current!.querySelectorAll<HTMLElement>("[data-stop]")];
    let gone = false, last = -1, queued = 0, pos = 0;
    /** Reads the scroll as a number of stops: 0 at the first, 1.5 halfway from the second to the third. */
    const read = () => {
      const eye = window.innerHeight / 2 + 34;
      const mids = stops.map((el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; });
      const next = mids.findIndex((m) => m > eye);
      const s = next < 0 ? stops.length - 1 : next === 0 ? 0 : next - 1 + (eye - mids[next - 1]) / (mids[next] - mids[next - 1]);
      if (Math.round(s) !== last) { setHere((last = Math.round(s))); useTour.setState({ hero: last === 0 && window.scrollY < window.innerHeight * 0.6 }); }
      if (shade.current) shade.current.style.opacity = useTour.getState().step !== null ? "0" : String(Math.max(0, 1 - s * 1.6)); // only the headline needs it
      const wide = window.innerWidth >= 1024;
      const intro = Math.max(0, 1 - s * 2);
      const tall = [-0.08 * intro, (window.innerHeight < 740 ? -0.34 : -0.27) - 0.025 * intro] as const;
      const [x, y] = wide ? WIDE : s < 0.5 && useTour.getState().step === null ? TALL_START : tall;
      trip.current?.shift(x, y);
      trip.current?.go(s);
      flat.current?.go(s);
      pos = s;
      return s;
    };
    // Scroll events can arrive faster than the screen draws. One read per frame is all the picture needs.
    const soon = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; read(); }); };
    const point = (e: PointerEvent) => e.pointerType === "mouse" && trip.current?.point((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    /** Frees both moving pictures and shows the still one. */
    const stillPic = () => { trip.current?.dispose(); trip.current = null; flat.current?.dispose(); flat.current = null; if (!gone) setView("still"); };
    /** Starts the moving 2D drive, once. False if this browser cannot draw it either. */
    const startFlat = () => {
      if (flat.current) return true;
      const css = getComputedStyle(document.documentElement), { settings } = useProgress.getState().progress;
      const made = createFlatDrive(flatCanvas.current!, { paint: css.getPropertyValue(PAINT_VAR[settings.paint]).trim(), odds: useLanes.getState().odds });
      if (!made) return false;
      made.go(pos, true);
      made.play();
      flat.current = made;
      return true;
    };
    /** No usable 3D: the moving 2D drive picks up where the car was, or the still picture if even that cannot run. */
    const flatten = () => {
      if (gone || paused) return;
      trip.current?.dispose();
      trip.current = null;
      if (!startFlat()) return stillPic();
      flat.current!.go(pos, true);
      flat.current!.play();
      setView("flat");
    };
    const load = async () => {
      read();
      if (paused) return stillPic();
      // The moving drive starts at once, so there is never a frozen frame while the 3D loads.
      if (!startFlat()) return stillPic();
      setView("flat");
      try {
        const { createTrip } = await import("@/components/world/trip");
        if (gone) return;
        const css = getComputedStyle(document.documentElement), { settings, stage } = useProgress.getState().progress;
        const made = await createTrip(canvas.current!, { tooSlow: flatten, paint: css.getPropertyValue(PAINT_VAR[settings.paint]).trim() });
        if (gone) return made.dispose();
        trip.current = made;
        made.paint(css.getPropertyValue(PAINT_VAR[settings.paint]).trim(), stage !== "full");
        const { odds } = useLanes.getState();
        made.say(odds);
        const now = read();
        made.go(now, true);
        const ms = made.settle(13);
        canvas.current!.dataset.ms = ms.toFixed(1);
        if (ms > 70) return flatten();
        made.start(now < 0.1);
        flat.current?.pause();
        setView("3d");
      } catch {
        flatten(); // no WebGL here, or the 3D code never arrived
      }
    };
    const surface = canvas.current!;
    surface.addEventListener("webglcontextlost", flatten);
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    window.addEventListener("pointermove", point, { passive: true });
    const watch = useTour.subscribe((now, before) => { if ((now.step === null) !== (before.step === null)) read(); });
    if (window.location.hash === "#tour") useTour.getState().start();
    void load();
    return () => {
      gone = true;
      watch();
      cancelAnimationFrame(queued);
      surface.removeEventListener("webglcontextlost", flatten);
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
      window.removeEventListener("pointermove", point);
      trip.current?.dispose();
      trip.current = null;
      flat.current?.dispose();
      flat.current = null;
    };
  }, [paused]);

  useEffect(() => {
    const color = getComputedStyle(document.documentElement).getPropertyValue(PAINT_VAR[paint]).trim();
    trip.current?.paint(color, !full);
    flat.current?.paint(color);
  }, [paint, full, view]);
  useEffect(() => useLanes.subscribe((now, before) => {
    if (now.picked.id !== before.picked.id) trip.current?.take(now.picked.word);
    trip.current?.say(now.odds);
    flat.current?.say(now.odds);
  }), []);

  return (
    <div ref={root} data-view={view} data-here={here} className="journey on-dark relative bg-asphalt text-on-dark">
      <div className={cx("sticky top-[var(--header-h)] h-[calc(100svh-var(--header-h))] overflow-hidden", touring && "z-20")}>
        <picture className={cx("absolute inset-0 transition-opacity duration-700", (view === "3d" || view === "flat") && "opacity-0")}>
          <source media="(max-width: 1023px)" srcSet={`/scenes/${STOPS[view === "still" ? here : 0].id}-tall.webp`} />
          <img src={`/scenes/${STOPS[view === "still" ? here : 0].id}.webp`} alt="" fetchPriority="high" className="h-full w-full object-cover" />
        </picture>
        <canvas key={paused ? "parked" : "running"} ref={canvas} aria-hidden className={cx("absolute inset-0 h-full w-full transition-opacity duration-700", view !== "3d" && "opacity-0")} />
        <canvas ref={flatCanvas} aria-hidden className={cx("absolute inset-0 h-full w-full transition-opacity duration-700", view !== "flat" && "opacity-0")} />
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
        {!reduce && <button type="button" className="drive-choice absolute right-3 top-3 z-30 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-yellow bg-asphalt px-4 font-display text-sm font-bold text-on-dark shadow-md" onClick={() => setChoice(view === "still" ? "on" : "off")}>
          <span className={cx("h-2.5 w-2.5 rounded-full", view === "still" ? "bg-yellow" : "bg-emerald-400")} />
          {view === "still" ? "Enable driving" : "Pause driving"}
        </button>}
      </div>
      {/* During the tour the ordinary page steps back, so there is only one thing to read. */}
      <div inert={touring} className={cx("pointer-events-none relative z-10 -mt-[calc(100svh-var(--header-h))]", touring && "invisible")}>{children}</div>
    </div>
  );
}
export const PAINT_VAR = { yellow: "--bus-yellow", green: "--guide-green", blue: "--route-blue", red: "--stop-red", white: "--white-sign", asphalt: "--asphalt-3" } as const;

/** One stop on the drive: a sign card standing beside the road. */
export function JourneyStop({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} data-stop aria-labelledby={`${id}-title`} className={cx("pointer-events-none relative flex min-h-[80svh] items-end lg:min-h-[calc(100svh-var(--header-h))] lg:items-center", className)}>
      <div className="container-road pb-6 lg:pb-0"><div className="pointer-events-auto lg:max-w-[31rem]">{children}</div></div>
    </section>
  );
}
