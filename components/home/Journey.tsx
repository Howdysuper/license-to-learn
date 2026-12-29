"use client";
// The original drive starts without input. A silent render of trip.ts plays
// immediately. Manual scrolling takes over on the same route, with live WebGL
// when fast enough, video seeking on slower GPUs and canvas as a last resort.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useStored } from "@/lib/useStored";
import { STOPS } from "@/components/world/route";
import type { Trip } from "@/components/world/trip";
import { useProgress } from "@/lib/progress/store";
import { cx } from "@/lib/site";

import { useLanes } from "./lanes";
import { createFlatDrive, type FlatDrive } from "./flatDrive";

/** Where the picture's middle sits: beside the card on a wide screen, above it on a phone. */
const WIDE = [0.195, -0.055] as const;
const media = () => matchMedia("(prefers-reduced-motion: reduce)");
function onMotionChange(notify: () => void) {
  const query = media();
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}
type View = "film" | "poster" | "3d" | "flat" | "still";

export function Journey({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<View>("poster");
  const [choice, setChoice] = useStored("ltl.driving");
  const [here, setHere] = useState(0);
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), flatCanvas = useRef<HTMLCanvasElement>(null), film = useRef<HTMLVideoElement>(null);
  const trip = useRef<Trip | null>(null), flat = useRef<FlatDrive | null>(null);
  const [replay, setReplay] = useState(0);
  const paint = useProgress((s) => s.progress.settings.paint), full = useProgress((s) => s.progress.stage === "full"), reduce = useProgress((s) => s.progress.settings.reduceMotion);

  const systemStill = useSyncExternalStore(onMotionChange, () => media().matches, () => true);
  const paused = reduce || choice === "off" || (systemStill && choice !== "on");
  useEffect(() => {
    const box = root.current!, video = film.current!, surface = canvas.current!;
    const stops = [...box.querySelectorAll<HTMLElement>("[data-stop]")];
    let gone = false, queued = 0, anim = 0, last = -1, pos = 0, goal = 0, ready = false, failed = false;
    // Font swaps and browser scroll restoration move the hero a few pixels
    // even without input. Only take the wheel after leaving that top band.
    const atTop = () => scrollY <= Math.max(64, innerHeight * .085);
    let cruise = !paused && atTop() && (!location.hash || location.hash === "#tour" || location.hash === "#start");
    const clock = performance.now();
    let previous = clock, attempted = false, warmup = 0;
    const portrait = matchMedia("(max-aspect-ratio: 1/1)");
    const display = (mode: View) => { if (!gone) setView(mode); };
    const read = () => {
      queued = 0;
      const eye = innerHeight / 2 + 34;
      const mids = stops.map(el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; });
      const k = mids.findIndex(m => m > eye);
      const s = k < 0 ? stops.length - 1 : k === 0 ? 0 : k - 1 + (eye - mids[k-1]) / (mids[k] - mids[k-1]);
      if (Math.round(s) !== last) setHere(last = Math.round(s));
      if (paused) return;
      if (!atTop() && cruise) { cruise = false; video.pause(); }
      if (!cruise && scrollY <= 36 && ready && !failed) {
        cruise = true;
        video.currentTime = 0;
        void video.play().catch(() => { if (cruise && !gone) broken(); });
      }
      goal = s;
      if (!cruise && !anim) anim = requestAnimationFrame(frame);
      // Never block a wheel or touch gesture with Three.js shader compilation.
      clearTimeout(warmup);
      if (!cruise && !attempted) warmup = window.setTimeout(() => { if (!gone && !cruise) void live(); }, 650);
    };
    const soon = () => { if (!queued) queued = requestAnimationFrame(read); };
    const pose = (value: number, jump = false) => {
      const intro = Math.max(0,1-value*2);
      const [x,y] = portrait.matches ? [-.065*intro,-.24-.035*intro] : WIDE;
      trip.current?.shift(x,y);
      trip.current?.go(value,jump);
      flat.current?.go(value,jump);
      box.dataset.road = value.toFixed(3);
      box.style.setProperty("--mileage", String(value / 5));
    };
    function frame(now: number) {
      anim = 0;
      if (gone || paused) return;
      const dt = Math.min(80, Math.max(0,now-previous)); previous = now;
      if (cruise) {
        pos = ready && !failed ? video.currentTime / 5 : ((now-clock) % 25000) / 5000;
      } else {
        pos += (goal-pos) * (1-Math.exp(-dt/95));
        if (Math.abs(pos-goal)<.002) pos=goal;
        if (ready && !failed && !trip.current && !video.seeking) {
          const target = Math.min(video.duration-.04, pos*5);
          if (Math.abs(video.currentTime-target)>.026) video.currentTime = target;
        }
      }
      pose(pos);
      if (cruise || pos!==goal || (video.seeking && !trip.current)) anim=requestAnimationFrame(frame);
    }
    const backup = () => {
      if (gone || paused) return;
      if (ready && !failed) { display("film"); return; }
      if (!flat.current) flat.current = createFlatDrive(flatCanvas.current!, { paint: getComputedStyle(document.documentElement).getPropertyValue(PAINT_VAR[useProgress.getState().progress.settings.paint]).trim(), odds: useLanes.getState().odds });
      flat.current?.go(pos,true); flat.current?.play();
      display(flat.current ? "flat" : "still");
    };
    const drop = () => { if (gone) return; const old = trip.current; trip.current=null; old?.dispose(); backup(); soon(); };
    async function live() {
      attempted=true;
      try {
        const {createTrip}=await import("@/components/world/trip");
        if (gone) return;
        const {settings,stage}=useProgress.getState().progress;
        const color=getComputedStyle(document.documentElement).getPropertyValue(PAINT_VAR[settings.paint]).trim();
        const made=await createTrip(surface,{tooSlow:drop,paint:color});
        if (gone) return made.dispose();
        trip.current=made; made.paint(color,stage!=="full"); made.say(useLanes.getState().odds);
        pose(pos,true);
        const ms=made.settle(15); surface.dataset.ms=ms.toFixed(1);
        if (ms>55) return drop();
        made.start(false); flat.current?.pause(); display("3d");
      } catch { drop(); }
    }
    const loaded=()=>{
      if (gone || paused) return;
      ready=true; failed=false;
      if (cruise) void video.play().catch(()=>{ if (cruise && !gone) broken(); });
      else { video.pause(); video.currentTime=Math.min(video.duration-.04,pos*5); }
      if (!trip.current) { flat.current?.pause(); display("film"); }
    };
    const broken=()=>{ failed=true; if(!trip.current) backup(); if(!attempted) void live(); };
    const source=()=>{
      if(paused) return;
      ready=false; failed=false; video.muted=true;
      video.src=portrait.matches ? "/drive/cruise-phone.mp4" : "/drive/cruise-wide.mp4";
      video.load();
    };
    const point=(e:PointerEvent)=>{ if(e.pointerType==="mouse") trip.current?.point(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1); };
    video.addEventListener("loadeddata",loaded); video.addEventListener("error",broken);
    surface.addEventListener("webglcontextlost",drop);
    portrait.addEventListener("change",source);
    window.addEventListener("scroll",soon,{passive:true}); window.addEventListener("resize",soon);
    window.addEventListener("pointermove",point,{passive:true});
    if(paused) display("still"); else { display("poster"); source(); anim=requestAnimationFrame(frame); }
    const slow=setTimeout(()=>{ if(!ready && !trip.current) backup(); },900);
    read();
    return ()=>{
      gone=true; clearTimeout(slow); clearTimeout(warmup); cancelAnimationFrame(queued); cancelAnimationFrame(anim);
      video.removeEventListener("loadeddata",loaded); video.removeEventListener("error",broken);
      surface.removeEventListener("webglcontextlost",drop); portrait.removeEventListener("change",source);
      window.removeEventListener("scroll",soon); window.removeEventListener("resize",soon); window.removeEventListener("pointermove",point);
      video.pause(); video.removeAttribute("src"); video.load();
      trip.current?.dispose(); trip.current=null; flat.current?.dispose(); flat.current=null;
    };
  },[paused,replay]);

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
      <div className="sticky top-[var(--header-h)] h-[calc(100svh-var(--header-h))] overflow-hidden">
        <picture className={cx("absolute inset-0 transition-opacity duration-700", (view === "3d" || view === "flat" || view === "film") && "opacity-0")}>
          <source media="(max-width: 1023px)" srcSet={`/scenes/${STOPS[view === "still" ? here : 0].id}-tall.webp`} />
          <img src={`/scenes/${STOPS[view === "still" ? here : 0].id}.webp`} alt="" fetchPriority="high" className="h-full w-full object-cover" />
        </picture>
        <video ref={film} aria-hidden muted loop playsInline disablePictureInPicture className={cx("cruise-film absolute inset-0 h-full w-full transition-opacity duration-300",view !== "film" && "opacity-0")} />
        <canvas key={paused ? "parked" : "running" + replay} ref={canvas} aria-hidden className={cx("absolute inset-0 h-full w-full transition-opacity duration-700", view !== "3d" && "opacity-0")} />
        <canvas ref={flatCanvas} aria-hidden className={cx("absolute inset-0 h-full w-full transition-opacity duration-700", view !== "flat" && "opacity-0")} />
        <div aria-hidden className="drive-shade absolute inset-0" />
        <nav aria-label="Stops on this drive" className={cx("absolute right-5 top-1/2 z-20 hidden -translate-y-1/2", "lg:block")}>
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
        <div className="road-meter" aria-hidden />
        {!reduce && <button type="button" className="drive-choice absolute right-3 top-3 z-30 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-yellow bg-asphalt px-4 font-display text-sm font-bold text-on-dark shadow-md" onClick={() => { if (view === "still" && choice === "on") setReplay(r=>r+1); setChoice(view === "still" ? "on" : "off"); }}>
          <span className={cx("h-2.5 w-2.5 rounded-full", view === "still" ? "bg-yellow" : "bg-emerald-400")} />
          {view === "still" ? "Enable driving" : "Pause driving"}
        </button>}
      </div>
      <div className="pointer-events-none relative z-10 -mt-[calc(100svh-var(--header-h))]">{children}</div>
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
