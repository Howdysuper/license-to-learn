"use client";
// components/road/Road.tsx: plays the replay and picks the picture. 3D loads only here, only after "Replay last night" is
// pressed. If it is slow to arrive, can't start, or draws too slowly, the flat picture tells the same story instead.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FastForward, Lightbulb, Pause, Play } from "lucide-react";
import type { DriveEvent, Night, Result } from "@/lib/drive/engine";
import { cx } from "@/lib/site";
import { FlatNight } from "./FlatNight";
import type { NightScene } from "./night";
import { DAY, SECONDS, clamp, frame, groundAt, skyAt, tell } from "./story";

export const SLOW = 35; // milliseconds a frame; slower than this and the flat picture is smoother
const ROUGH = 50; // milliseconds between real frames on the page; slower than this looks like stuttering
export const WAIT = 4000; // how long to wait for the 3D code before starting without it
export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reduceMotion === "true";

/** Width divided by height of an element, kept up to date. */
export function useAspect<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [aspect, setAspect] = useState(2.4);
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => e.contentRect.height && setAspect(e.contentRect.width / e.contentRect.height));
    if (ref.current) watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return [ref, aspect] as const;
}

export function Road({ night, log, result, title, onMorning }: { night: Night; log: DriveEvent[]; result: Result; title: React.ReactNode; onMorning: () => void }) {
  const story = useMemo(() => tell(night, log, result), [night, log, result]);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [highBeams, setHighBeams] = useState(false);
  const [view, setView] = useState<"waiting" | "flat" | "3d">("waiting");
  const [box, aspect] = useAspect<HTMLDivElement>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<NightScene | null>(null);
  const giveUp = useRef(() => {});

  // Pick the picture once, then start driving.
  useEffect(() => {
    let gone = false;
    const surface = canvas.current!;
    const start = (next: "flat" | "3d", still = false) => {
      if (gone) return;
      setView(next);
      if (still) setT(1);
      else setPlaying(true);
    };
    const flat = () => {
      scene.current?.dispose();
      scene.current = null;
      if (!gone) setView("flat");
    };
    const choose = async () => {
      if (prefersStill()) return start("flat", true);
      try {
        const late = new Promise<never>((_, no) => setTimeout(() => no(new Error("The 3D code took too long.")), WAIT));
        const { createNight } = await Promise.race([import("./night"), late]);
        if (gone) return;
        const made = await createNight(surface, story, "mirror", () => giveUp.current());
        if (gone) return made.dispose();
        const ms = made.settle(13); // lowers the sharpness first, and gives up only if that isn't enough
        surface.dataset.ms = ms.toFixed(1);
        if (ms > SLOW) {
          made.dispose();
          return start("flat");
        }
        scene.current = made;
        made.start();
        start("3d");
      } catch {
        start("flat");
      }
    };
    giveUp.current = flat;
    surface.addEventListener("webglcontextlost", flat);
    void choose();
    return () => {
      gone = true;
      surface.removeEventListener("webglcontextlost", flat);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [story]);

  // The only thing that moves by itself: t climbs from 0 to 1, and stops.
  useEffect(() => {
    if (!playing) return;
    let id = 0;
    let last = performance.now();
    const gaps: number[] = [];
    const tick = (now: number) => {
      const gap = now - last;
      const step = Math.min(gap, 100) / 1000 / SECONDS;
      last = now;
      // A second check, on the whole page this time: before the first sign goes by, is it really running smoothly?
      if (scene.current && gaps.length < 24 && gap < 1000 && gaps.push(gap) === 24 && [...gaps].sort((a, b) => a - b)[12] > ROUGH) giveUp.current();
      setT((x) => clamp(x + step));
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);
  const over = t >= 1;
  if (over && playing) setPlaying(false);
  const arrived = useRef(onMorning);
  useEffect(() => {
    if (over) arrived.current();
  }, [over]);

  useLayoutEffect(() => scene.current?.show(t, highBeams), [t, highBeams, view]);

  const now = frame(story, t, highBeams);
  const day = now.dawn > DAY;
  const move = (next: number) => {
    setPlaying(false);
    setT(clamp(next));
  };
  const drive = (beams: boolean) => {
    setHighBeams(beams);
    if (prefersStill()) return move(beams ? 0.1 : 1);
    if (over || beams !== highBeams) setT(0);
    setPlaying(true);
  };
  const said = now.caption;
  return (
    <div className={cx("full-bleed", !day && "on-dark")} style={{ background: groundAt(now.dawn), color: day ? "var(--ink)" : "var(--on-dark)" }}>
      <div className="pb-4 pt-6" style={{ background: skyAt(now.dawn) }}>{title}</div>
      <div ref={box} data-view={view} data-t={t.toFixed(3)} className="relative h-[clamp(19rem,60svh,36rem)] overflow-hidden" style={{ background: skyAt(now.dawn) }}>
        <canvas ref={canvas} aria-hidden className={cx("absolute inset-0 h-full w-full", view !== "3d" && "invisible")} />
        {view !== "3d" && <FlatNight story={story} now={now} highBeams={highBeams} aspect={aspect} />}
        {said && (
          <div className={cx("container-road absolute inset-x-0", day ? "top-4 sm:top-6" : "bottom-4 sm:bottom-6")}>
            <p className={cx("w-fit max-w-[34rem] leading-snug", !day && "rounded-md bg-asphalt px-4 py-3")}>
              <span className={cx("block font-code text-2xl font-bold sm:text-3xl", !day && "text-yellow")}>{said.time}</span>
              <span className={day ? "text-xl font-semibold" : "text-lg"}>{said.text}</span>
            </p>
          </div>
        )}
      </div>
      <div className="container-road flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
        <button type="button" className="btn btn-yellow min-w-44" disabled={view === "waiting"} onClick={() => (playing ? setPlaying(false) : drive(highBeams))}>
          {playing ? <><Pause size={18} aria-hidden /> Pause</> : <><Play size={18} aria-hidden /> {over ? "Replay last night" : view === "waiting" ? "Starting the car" : "Keep driving"}</>}
        </button>
        {over ? (
          <button type="button" className="btn btn-quiet bg-sign-white" onClick={() => drive(!highBeams)}><Lightbulb size={18} aria-hidden /> {highBeams ? "Drive it with your own lights" : "Drive it with high beams on"}</button>
        ) : (
          <button type="button" className="btn btn-quiet bg-sign-white text-ink" onClick={() => move(1)}>Skip to morning <FastForward size={18} aria-hidden /></button>
        )}
        <div className="min-w-56 flex-1">
          <input
            type="range" min={0} max={1} step={0.005} value={t} className="block accent-[var(--bus-yellow)]" aria-label="Move through the night"
            aria-valuetext={said ? `${said.time}. ${said.text}` : "Driving"}
            onChange={(e) => move(Number(e.target.value))}
            onKeyDown={(e) => {
              const by = { ArrowRight: 0.02, ArrowUp: 0.02, ArrowLeft: -0.02, ArrowDown: -0.02 }[e.key];
              if (!by) return;
              e.preventDefault();
              move(t + by);
            }}
          />
        </div>
      </div>
    </div>
  );
}
