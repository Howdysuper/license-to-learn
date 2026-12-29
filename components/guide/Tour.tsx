"use client";
// components/guide/Tour.tsx: Wendy's tour. She stands in one place, the car drives from stop to stop behind her, and each stop
// has one short idea and something to press. The script is TOUR in content/dot.ts. Nothing here is required: "End tour"
// is always on screen, and so is Next.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { LABS, labHref } from "@/content/catalog";
import { TOUR } from "@/content/dot";
import { prefersStill } from "@/components/road/Road";
import { nextStop } from "@/lib/progress/next";
import { useProgress } from "@/lib/progress/store";
import { cx } from "@/lib/site";
import { Bubble } from "./Bubble";
import { LEARNED, SignDemo } from "./SignDemo";
import { SoundButton, Speech, useVoice } from "./Speech";
import { driving, driveTo, stopDriving, useTour } from "./ride";

/** Ends the tour right where you are. The ordinary page comes back around you. */
function leave() {
  useTour.getState().end();
  requestAnimationFrame(() => document.getElementById("main")?.focus({ preventScroll: true }));
}

export function Tour({ step }: { step: number }) {
  const { go, pick, end, lab } = useTour();
  const [answer, setAnswer] = useState<{ step: number; choice: number } | null>(null);
  const progress = useProgress((s) => s.progress);
  const heading = useRef<HTMLHeadingElement>(null), forward = useRef<HTMLButtonElement>(null);
  const it = TOUR[step], mine = answer?.step === step ? answer.choice : null, chosen = mine === null ? undefined : it.choices?.[mine];
  const learned = it.special === "signs" && mine !== null;
  const reply = learned ? LEARNED : chosen?.reply;
  const following = useRef(false);
  const voice = useVoice(reply ?? `${it.title} ${it.say} ${it.ask ?? ""}`);
  const next = nextStop(progress), fun = LABS.find((l) => l.id === lab);

  useEffect(() => {
    if (!following.current) {
      driveTo(it.stop, (document.documentElement.dataset.driveMotion === "off" || (prefersStill() && document.documentElement.dataset.driveMotion !== "on")) || useProgress.getState().progress.settings.reduceMotion);
      heading.current?.focus({ preventScroll: true });
    }
    following.current = false;
    heading.current?.closest(".thought-content")?.scrollTo(0, 0);
  }, [step, it.stop]);
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || (e.target as Element)?.closest?.("input, textarea, select, header, dialog")) return;
      if (e.key === "Escape") leave();
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); useTour.getState().go(e.key === "ArrowRight" ? 1 : -1); }
    };
    // Scrolling the road updates Wendy without snapping the page back to a stop.
    const stops = Array.from(document.querySelectorAll<HTMLElement>("[data-stop]"));
    let raf = 0;
    const sync = () => {
      raf = 0;
      const current = useTour.getState().step;
      if (current === null || driving()) return;
      const eye = window.innerHeight / 2 + 34;
      const nearest = stops.map((el) => { const r = el.getBoundingClientRect(); return { id: el.id, d: Math.abs(r.top + r.height / 2 - eye) }; }).sort((a, b) => a.d - b.d)[0];
      if (!nearest || TOUR[current].stop === nearest.id) return;
      const next = TOUR.findIndex((s) => s.stop === nearest.id);
      if (next < 0) return;
      following.current = true;
      useTour.setState({ step: next });
    };
    const move = () => { if (!raf) raf = requestAnimationFrame(sync); };
    window.addEventListener("keydown", keys);
    window.addEventListener("wheel", stopDriving, { passive: true });
    window.addEventListener("touchstart", stopDriving, { passive: true });
    window.addEventListener("scroll", move, { passive: true });
    return () => {
      window.removeEventListener("keydown", keys);
      window.removeEventListener("wheel", stopDriving);
      window.removeEventListener("touchstart", stopDriving);
      window.removeEventListener("scroll", move);
      cancelAnimationFrame(raf); stopDriving();
    };
  }, []);
  const choose = (i: number) => {
    setAnswer({ step, choice: i });
    const l = it.choices?.[i].lab;
    if (l) pick(l);
    requestAnimationFrame(() => {
      if (it.choices) forward.current?.focus({ preventScroll: true }); // the button that was pressed is gone, so move on to Next
      forward.current?.scrollIntoView({ block: "nearest" }); // on a very small phone the bubble scrolls
    });
  };

  return (
    <section aria-label="Tour with Wendy" className="pointer-events-none absolute inset-0 z-20 flex items-end">
      <div className="container-road pb-4 lg:pb-0">
        <Bubble mood={chosen?.mood ?? (learned ? "think" : it.mood)} talking={voice.talking} className="tour-host">
          <div className="-mt-1 flex items-center gap-2">
            <span className="text-sm font-bold text-green">Wendy</span>
            <ol aria-hidden className="flex flex-1 gap-1">{TOUR.map((s, i) => <li key={s.title} className={cx("h-1.5 flex-1 rounded-full transition-colors duration-500", i <= step ? "bg-green" : "bg-paper-3")} />)}</ol>
            <span className="text-sm text-ink-soft"><span className="sr-only">Step </span>{step + 1} of {TOUR.length}</span>
            <SoundButton voice={voice} />
          </div>
          <h2 ref={heading} tabIndex={-1} className="text-[1.45rem] font-black outline-none">{it.title}</h2>
          <Speech text={it.say} className="mt-1.5 leading-snug" />

          {step === 0 && <p className="mt-3 text-sm font-semibold"><Link href={next.href} onClick={end}>{next.kind === "first" ? "Start Lesson 1.1 instead" : "Resume: " + next.title}</Link></p>}
          {it.ask && it.choices && !chosen && (
            <div key={step} className="animate-rise mt-3" >
              <p id="dot-asks" className="font-semibold leading-snug">{it.ask}</p>
              <div role="group" aria-labelledby="dot-asks" className="mt-2 flex flex-wrap gap-2">
                {it.choices.map((c, i) => <button key={c.label} type="button" onClick={() => choose(i)} className="btn btn-quiet bg-yellow-tint">{c.label}</button>)}
              </div>
            </div>
          )}
          {it.special === "signs" && <SignDemo onLearn={() => choose(0)} />}
          <div aria-live="polite">
            {reply && (
              <div className="animate-rise mt-3 border-t border-rule pt-3">
                {chosen && <p className="mb-2 w-fit rounded-xl rounded-bl-none bg-asphalt px-3 py-1 text-sm font-semibold text-on-dark"><span className="sr-only">You said: </span>{chosen.label}</p>}
                <Speech text={reply} className="font-semibold leading-snug" />
              </div>
            )}
          </div>

          {it.special === "finish" ? (
            <div className="mt-4 grid gap-2">
              <Link href={next.href} onClick={end} className="btn btn-primary">{next.kind === "first" ? "Start Lesson 1.1" : next.title} {next.minutes ? `(${next.minutes} min)` : ""} <ArrowRight size={18} aria-hidden /></Link>
              <Link href={fun ? labHref(fun.id) : "/test-track/"} onClick={end} className="btn btn-quiet">{fun ? `Try your lab: ${fun.title} (${fun.minutes} min)` : "Try a lab first"}</Link>
              <div className="flex justify-between"><button type="button" onClick={() => go(-1)} className="btn btn-quiet btn-sm min-h-11 border-transparent"><ArrowLeft size={16} aria-hidden /> Back</button><button type="button" onClick={leave} className="btn btn-quiet btn-sm min-h-11 border-transparent">Look around on my own</button></div>
            </div>
          ) : (
            <div className="tour-controls mt-4 flex flex-wrap items-center gap-1">
              <button ref={forward} type="button" onClick={() => go(1)} className="btn btn-primary">{step === 0 ? "Let’s ride" : "Next"} <ArrowRight size={18} aria-hidden /></button>
              {step > 0 && <button type="button" onClick={() => go(-1)} className="btn btn-quiet min-w-11 border-transparent px-3" aria-label="Back"><ArrowLeft size={18} aria-hidden /></button>}
              <button type="button" onClick={leave} className="btn btn-quiet btn-sm ml-auto min-h-11 border-transparent text-ink-soft"><X size={16} aria-hidden /> End tour</button>
            </div>
          )}
        </Bubble>
      </div>
    </section>
  );
}
