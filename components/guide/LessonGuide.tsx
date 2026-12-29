"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowDown, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { WALKTHROUGH } from "@/content/walkthrough";
import { useProgress } from "@/lib/progress/store";
import { useStored } from "@/lib/useStored";
import { Dot } from "./Dot";

// Instructions sit beside each task. Move focus only on request, never while
// someone is reading, dragging a slider or choosing an answer.
export function goToStep(id: string) {
  requestAnimationFrame(() => {
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start" });
  });
}

export function guideKey(id: string) { return "ltl.guide." + id; }

function Jump({ to, children }: { to: string; children: React.ReactNode }) {
  return <button type="button" className="btn btn-primary" onClick={() => goToStep(to)}>{children} <ArrowDown size={17} aria-hidden /></button>;
}

const subscribe = () => () => {};

// Sound is opt-in for each step. Do not read all the off-screen instructions
// at once, even when the learner turned on sound for the home tour.
function Instructor({ step, text }: { step: Props["step"]; text: string }) {
  const supported = useSyncExternalStore(subscribe, () => "speechSynthesis" in window, () => false);
  const [speaking, setSpeaking] = useState(false);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => () => {
    if (utterance.current) {
      utterance.current.onend = utterance.current.onerror = null;
      utterance.current = null;
      window.speechSynthesis.cancel();
    }
  }, []);
  function speak() {
    const synth = window.speechSynthesis;
    synth.cancel();
    if (speaking) { utterance.current = null; setSpeaking(false); return; }
    const line = new SpeechSynthesisUtterance(text);
    utterance.current = line;
    line.onend = line.onerror = () => {
      if (utterance.current === line) { utterance.current = null; setSpeaking(false); }
    };
    setSpeaking(true);
    synth.speak(line);
  }
  const label = speaking ? "Stop Wendy" : "Hear this step";
  return <>
    <span className="wendy-portrait relative block aspect-square overflow-hidden rounded-full bg-yellow sm:row-span-2 sm:self-center">
      <Dot mood={step === "read" ? "wave" : step === "practice" ? "point" : "happy"} talking={speaking} className="absolute" />
    </span>
    {supported && <button type="button" onClick={speak} className="absolute -top-2 right-9 grid h-11 w-11 place-items-center rounded-lg hover:bg-paper-2" title={label} aria-label={label} aria-pressed={speaking}>
      {speaking ? <VolumeX size={19} aria-hidden /> : <Volume2 size={19} aria-hidden />}
    </button>}
  </>;
}

type Props = { lessonId: string; step: "read" | "practice" | "check"; questions: string[]; fallback?: string };

export function LessonGuide({ lessonId, step, questions, fallback }: Props) {
  const [hidden, setHidden] = useStored(guideKey(lessonId));
  const saved = useProgress((s) => s.progress.lessons[lessonId]);
  const [read, practice] = WALKTHROUGH[lessonId];
  const first = step === "read", quiz = step === "check";
  const count = questions.length;
  const remaining = questions.filter((id) => !saved?.answered.includes(id));
  const done = !!saved?.done || !remaining.length;
  const resume = !done && !!saved?.attempts;
  const number = questions.indexOf(remaining[0]) + 1;
  const id = "guide-" + step;
  const toggle = () => { setHidden(hidden ? "" : "hide"); goToStep(id); };
  if (hidden) return (
    <div id={id} tabIndex={-1} className="outline-none">
      {fallback && <p className="measure text-lg">{fallback}</p>}
      <button type="button" className="btn btn-quiet no-print mt-2" onClick={toggle}><RotateCcw size={16} aria-hidden /> Show Wendy’s guide</button>
    </div>
  );
  const instruction = first ? read : quiz ? (done ? "You’ve finished this lesson. Review your answers or continue below." :
    "Pick one answer and press Check answer on each question. If you miss one, read the hint and try a different choice.") : practice;
  const status = done ? "Already finished. You can review without losing progress." : resume ? (count - remaining.length) + " of " + count + " correct. Pick up where you left off." : "To finish, get all " + count + " check questions right. You can retry.";
  return (
    <section id={id} tabIndex={-1} aria-label={"Wendy: " + step} className="no-print animate-rise rounded-2xl border-2 border-ink bg-sign-white p-4 text-ink focus-visible:outline-green sm:p-5">
      <div className="relative grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-5">
        <Instructor step={step} text={first ? read + " " + status : instruction ?? ""} />
        <div className="pr-20 font-display font-extrabold leading-tight">
          <span className="block text-sm text-green">Wendy <span aria-hidden className="max-[370px]:hidden">· </span><span className="whitespace-nowrap max-[370px]:block">Step {first ? 1 : quiz && practice ? 3 : 2} of {practice ? 3 : 2}</span></span>
          <span className="text-xl">{first ? "Start here" : quiz ? "Finish the lesson" : "Try it yourself"}</span>
        </div>
        <button type="button" className="absolute -right-2 -top-2 grid h-11 w-11 place-items-center rounded-lg hover:bg-paper-2" onClick={toggle} aria-label="Hide Wendy’s guide for this lesson" title="Hide guide for this lesson"><X size={19} aria-hidden /></button>
        <div className="col-span-2 sm:col-span-1">
          <p className="max-w-[64ch] leading-snug">{instruction}</p>
          {first && <p className="mt-2 text-sm font-semibold text-ink-soft">{status}</p>}
          {quiz && <p className="mt-2 text-sm font-bold text-green" aria-live="polite">{count - remaining.length} of {count} correct</p>}
          {first && <div className="mt-3 flex flex-wrap gap-2">
            {done ? <Jump to="lesson-finish">See next step</Jump> : resume ? <Jump to={"question-" + number}>Resume question {number}</Jump> : null}
            <button type="button" className={done || resume ? "btn btn-quiet" : "btn btn-primary"} onClick={() => goToStep("lesson-read")}>{done || resume ? "Read again" : "Start reading"} <ArrowDown size={17} aria-hidden /></button>
            {practice && <button type="button" className="btn btn-quiet" onClick={() => goToStep("guide-practice")}>Go to practice</button>}
          </div>}
          {quiz && <div className="mt-3">{done ? <Jump to="lesson-finish">See next step</Jump> : <Jump to={"question-" + number}>Go to question {number}</Jump>}</div>}
        </div>
      </div>
    </section>
  );
}

export function NextStep({ lessonId, to, label }: { lessonId: string; to: string; label: string }) {
  const [hidden] = useStored(guideKey(lessonId));
  return hidden ? null : <div className="no-print mt-5"><Jump to={to}>{label}</Jump></div>;
}
