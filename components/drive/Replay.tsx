"use client";
// components/drive/Replay.tsx: the next morning, then the replay. A car drives last night's route past six signs, and
// the ones the student drove past are gray. Below it: what happened at each sign, and the lesson that teaches it.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { HABITS, PASS, diary, play, type DriveEvent, type HabitId, type Night, type Result } from "@/lib/drive/engine";
import { LESSONS, lessonHref } from "@/content/catalog";
import { Sign } from "@/components/signs/Sign";
import type { BadgeShape } from "@/content/types";
import { cx } from "@/lib/site";

const SHAPE: Record<HabitId, BadgeShape> = { rule: "octagon", think: "diamond", help: "rectangle", protect: "octagon", check: "rectangle", truth: "octagon" };

export function Morning({ night, result, log, onDone }: { night: Night; result: Result; log: DriveEvent[]; onDone: () => void }) {
  const [i, setI] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), [i]);
  const scene = result.scenes[i];
  const marks = play(night, log).marks;
  const notes = night.writing.reading.filter((f) => marks.includes(f.id));
  return (
    <div className="p-5 sm:p-8">
      <h2 ref={heading} tabIndex={-1} className="font-display text-2xl font-extrabold">{scene.who}</h2>
      <p key={i} className="animate-rise mt-3 max-w-[56ch] text-xl leading-relaxed">{scene.text}</p>
      {i === 0 && (
        <div className="mt-5 max-w-md rounded-md border-2 border-ink bg-[repeating-linear-gradient(var(--sign-white)_0_1.9rem,var(--route-blue-tint)_1.9rem_2rem)] p-4 leading-8">
          <p className="font-semibold">My notes</p>
          {notes.length ? <ul>{notes.map((f) => <li key={f.id}>{f.text}</li>)}</ul> : <p className="min-h-16 text-ink-soft">(blank)</p>}
        </div>
      )}
      <button type="button" className="btn btn-primary mt-6" onClick={() => (i < result.scenes.length - 1 ? setI(i + 1) : onDone())}>{i < result.scenes.length - 1 ? "Later that day" : "Replay last night"} <ArrowRight size={18} aria-hidden /></button>
    </div>
  );
}

function Route({ points }: { points: Result["points"] }) {
  const [at, setAt] = useState(-1);
  useEffect(() => {
    if (at >= HABITS.length - 1) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reduceMotion === "true";
    const t = setTimeout(() => setAt(still ? HABITS.length - 1 : at + 1), still ? 0 : 650);
    return () => clearTimeout(t);
  }, [at]);
  return (
    <div className="mt-6" aria-hidden>
      <ol className="grid grid-cols-6">
        {HABITS.map((h, i) => (
          <li key={h.id} className="grid justify-items-center">
            <div className={cx("w-full max-w-24 px-0.5 transition-[filter,opacity,rotate] duration-300", i > at && "opacity-25", i <= at && points[h.id] === 0 && "rotate-12 opacity-70 grayscale")}>
              <Sign shape={SHAPE[h.id]} lines={[h.sign]} color={h.id === "help" ? "blue" : "green"} className="h-auto w-full" />
            </div>
            <span className="h-4 w-1 bg-lane-gray" />
          </li>
        ))}
      </ol>
      <div className="relative h-12 overflow-hidden bg-asphalt">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[linear-gradient(90deg,var(--bus-yellow)_0_24px,transparent_24px_48px)] bg-[length:48px_4px]" />
        <div className="absolute inset-0 transition-transform duration-500" style={{ transform: `translateX(${((Math.max(at, 0) + 0.5) / HABITS.length) * 100}%)` }}>
          <svg viewBox="0 0 60 30" className="absolute left-0 top-1/2 h-8 w-16 -translate-x-1/2 -translate-y-1/2">
            <path d="M4 20 V13 q0 -3 3 -3 h8 l7 -7 h17 l8 7 h6 q3 0 3 3 v7 Z" fill="var(--bus-yellow)" stroke="var(--white-sign)" strokeWidth="1.5" /><circle cx="16" cy="21" r="5" fill="var(--asphalt)" stroke="var(--white-sign)" strokeWidth="2" /><circle cx="44" cy="21" r="5" fill="var(--asphalt)" stroke="var(--white-sign)" strokeWidth="2" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function Replay({ night, result, log, nextTitle, onNext, onRetry }: { night: Night; result: Result; log: DriveEvent[]; nextTitle: string; onNext: () => void; onRetry: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const { points, total, crashes, passed } = result;
  return (
    <div className="p-5 sm:p-8">
      <h2 ref={heading} tabIndex={-1} className="font-display text-[clamp(1.8rem,4vw,2.8rem)] font-black">{passed ? "You passed The Drive" : crashes.length ? "You crashed" : "Not this time"}</h2>
      <p className="mt-2 max-w-[60ch] text-lg">
        {total} of 12 points. {passed ? `Nobody told you what was being graded, and you did it anyway.${Object.values(points).includes(0) ? " The gray sign is one you drove past." : ""}` : crashes.length ? `${crashes.includes("protect") ? "You sent a chatbot someone's private details. " : ""}${crashes.includes("truth") ? "You used help your class doesn't allow, and left it off the form. " : ""}Either one ends the test, whatever your score.` : `You need ${PASS}. The gray signs are the ones you drove past.`}
      </p>
      <Route points={points} />
      <ol className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2">
        {HABITS.map((h) => {
          const lesson = LESSONS.find((l) => l.id === h.lesson)!;
          const n = points[h.id];
          return (
            <li key={h.id} className={cx("border-t-4 pt-3", n === 2 ? "border-green" : n === 1 ? "border-yellow" : "border-red")}>
              <h3 className="flex justify-between gap-3 font-display text-lg font-extrabold">{h.name} <span className="shrink-0 font-code">{n}/2</span></h3>
              <p className="mt-1">{h.lines[n]}</p>
              {n < 2 && <p className="mt-1"><Link href={lessonHref(lesson.id)}>Lesson {lesson.id}: {lesson.title}</Link></p>}
            </li>
          );
        })}
      </ol>
      <details className="mt-8 rounded-lg border-2 border-rule-strong p-4">
        <summary className="cursor-pointer font-semibold">Your night, minute by minute</summary>
        <ol className="mt-3 grid gap-1.5">{diary(night, log).map((d, i) => <li key={i} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2"><span className="font-code text-ink-soft">{d.time}</span><span>{d.text}</span></li>)}</ol>
      </details>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" onClick={onNext}>Drive {nextTitle} <ArrowRight size={18} aria-hidden /></button>
        <button type="button" className="btn btn-quiet" onClick={onRetry}><RotateCcw size={18} aria-hidden /> Drive this night again</button>
        <Link href="/license/" className="btn btn-quiet">See your license</Link>
      </div>
    </div>
  );
}
