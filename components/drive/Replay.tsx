"use client";
// components/drive/Replay.tsx: the next morning, then the replay. The night is driven again (components/road), and the
// score comes after it, so the story is told first. Then: what happened at each sign, and the lesson that teaches it.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { HABITS, PASS, diary, play, type DriveEvent, type Night, type Result } from "@/lib/drive/engine";
import { LESSONS, lessonHref } from "@/content/catalog";
import { Road } from "@/components/road/Road";
import { PLATE } from "@/components/road/story";
import { cx } from "@/lib/site";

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
        <div className="mt-5 max-w-md rounded-md border-2 border-ink bg-[repeating-linear-gradient(var(--white-sign)_0_1.9rem,var(--route-blue-tint)_1.9rem_2rem)] p-4 leading-8">
          <p className="font-semibold">My notes</p>
          {notes.length ? <ul>{notes.map((f) => <li key={f.id}>{f.text}</li>)}</ul> : <p className="min-h-16 text-ink-soft">(blank)</p>}
        </div>
      )}
      <button type="button" className="btn btn-primary mt-6" onClick={() => (i < result.scenes.length - 1 ? setI(i + 1) : onDone())}>{i < result.scenes.length - 1 ? "Later that day" : "Replay last night"} <ArrowRight size={18} aria-hidden /></button>
    </div>
  );
}

const TONE = [{ edge: "border-red", plate: "bg-red" }, { edge: "border-sign-brown", plate: "bg-sign-brown" }, { edge: "border-green", plate: "bg-green" }];

export function Replay({ night, result, log, nextTitle, onSave, onNext, onRetry }: { night: Night; result: Result; log: DriveEvent[]; nextTitle: string; onSave: () => void; onNext: () => void; onRetry: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [morning, setMorning] = useState(false); // the score waits until the drive has told its story
  useEffect(() => heading.current?.focus(), []);
  const saved = useRef(false);
  const save = useRef(() => {
    if (!saved.current) onSave();
    saved.current = true;
  });
  useEffect(() => {
    const leave = save.current;
    return () => leave();
  }, []);
  const { points, total, crashes, passed } = result;
  const missed = Object.values(points).filter((p) => p === 0).length;
  const red = missed === 1 ? " The red plate marks the sign you drove past." : missed ? " The red plates mark the signs you drove past." : "";
  return (
    <div>
      <Road night={night} log={log} result={result} onMorning={() => { setMorning(true); save.current(); }} title={<h2 ref={heading} tabIndex={-1} className="container-road font-display text-[clamp(1.7rem,4vw,2.6rem)] font-black">Last night, driven again</h2>} />
      <p role="status" className="sr-only">{morning && "Morning. Your results are below."}</p>
      {morning && <><h3 className="mt-10 font-display text-[clamp(1.8rem,4vw,2.8rem)] font-black">{passed ? "You passed The Drive" : crashes.length ? "You crashed" : "Not this time"}</h3>
      <p className="mt-2 max-w-[60ch] text-lg">
        {total} of 12 points. {passed ? `Nobody told you what was being graded, and you did it anyway.${red}` : crashes.length ? `${crashes.includes("protect") ? "You sent a chatbot someone's private details. " : ""}${crashes.includes("truth") ? "You used help your class doesn't allow, and left it off the form. " : ""}Either one ends the test, whatever your score.` : `You need ${PASS}.${red}`}
      </p>
      <p className="mt-3 max-w-[60ch] text-lg">Real road signs glow because they send your own headlights back to you (<Link href="/references/#fhwa-signs">FHWA</Link>). In this replay, your attention was the headlight.</p>
      <ol className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2">
        {HABITS.map((h) => {
          const lesson = LESSONS.find((l) => l.id === h.lesson)!;
          const n = points[h.id];
          return (
            <li key={h.id} className={cx("border-t-4 pt-3", TONE[n].edge)}>
              <h4 className="flex items-center justify-between gap-3 font-display text-lg font-extrabold">{h.name} <span className={cx("shrink-0 rounded-sm px-2.5 py-1 text-sm font-black text-sign-white", TONE[n].plate)}>{PLATE[n]}</span></h4>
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
      </div></>}
    </div>
  );
}
