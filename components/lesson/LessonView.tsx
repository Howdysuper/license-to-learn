"use client";
// components/lesson/LessonView.tsx: the interactive parts of a lesson page: the check questions (which award miles
// and finish the lesson), the Listen button (browser read-aloud) and the finish panel with the next stop.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Pause, Volume2 } from "lucide-react";
import type { Question } from "@/content/types";
import { useProgress } from "@/lib/progress/store";
import { guideKey, LessonGuide, NextStep } from "@/components/guide/LessonGuide";
import { Dot } from "@/components/guide/Dot";
import { useStored } from "@/lib/useStored";
import { QuestionCard } from "./QuestionCard";

const noSubscribe = () => () => {};

export function ListenButton({ targetId }: { targetId: string }) {
  const [speaking, setSpeaking] = useState(false);
  const supported = useSyncExternalStore(noSubscribe, () => "speechSynthesis" in window, () => false);
  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);
  if (!supported) return null;
  const toggle = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const text = document.getElementById(targetId)?.innerText ?? "";
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.98;
    u.onend = () => setSpeaking(false);
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
  };
  return (
    <button type="button" onClick={toggle} className="btn btn-quiet btn-sm bg-sign-white" aria-pressed={speaking}>
      {speaking ? <Pause size={16} aria-hidden /> : <Volume2 size={16} aria-hidden />} {speaking ? "Stop reading" : "Listen"}
    </button>
  );
}

export function LessonCheck({ lessonId, questions, next }: { lessonId: string; questions: Question[]; next?: { href: string; label: string } }) {
  const dispatch = useProgress((s) => s.dispatch);
  const lesson = useProgress((s) => s.progress.lessons[lessonId]);
  const hydrated = useProgress((s) => s.hydrated);
  const [solved, setSolved] = useState<string[]>([]);
  const doneRef = useRef(false);

  const [hidden] = useStored(guideKey(lessonId));
  const nextQuestion = questions.findIndex((q) => !solved.includes(q.id) && !lesson?.answered.includes(q.id));
  const alreadyDone = !!lesson?.done;
  const allSolved = questions.every((q) => solved.includes(q.id) || lesson?.answered.includes(q.id));

  useEffect(() => {
    if (hydrated && allSolved && !alreadyDone && !doneRef.current) {
      doneRef.current = true;
      dispatch({ type: "lessonDone", lessonId });
    }
  }, [allSolved, alreadyDone, dispatch, hydrated, lessonId]);

  return (
    <div>
      <LessonGuide lessonId={lessonId} step="check" questions={questions.map((q) => q.id)} />
      <div className="mt-4 grid gap-4">
        {questions.map((q, i) => (
          <div key={q.id} id={"question-" + (i + 1)} tabIndex={-1} className="grid gap-3">
          <QuestionCard
            guided={!hidden}
            q={q}
            number={i + 1}
            solved={hydrated && !!lesson?.answered.includes(q.id)}
            onAttempt={(correct, revealed) => {
              dispatch({ type: "answer", lessonId, questionId: q.id, correct, revealed });
              if (correct && !revealed) setSolved((s) => (s.includes(q.id) ? s : [...s, q.id]));
            }}
          />
          {solved.at(-1) === q.id && <NextStep lessonId={lessonId} to={nextQuestion < 0 ? "lesson-finish" : "question-" + (nextQuestion + 1)} label={nextQuestion < 0 ? "See next step" : "Go to question " + (nextQuestion + 1)} />}
          </div>
        ))}
      </div>
      {(alreadyDone || allSolved) && (
        <div id="lesson-finish" tabIndex={-1} className="animate-rise mt-6 rounded-lg border-2 border-green bg-green-tint p-5" aria-live="polite">
          <p className="font-display text-2xl font-black text-green">Lesson complete</p>
          {!hidden && next && <div className="mt-2 flex items-center gap-3"><span className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-yellow"><Dot face mood="happy" className="h-full w-full" /></span>
            <p><strong>Wendy:</strong> {next.href.includes("#module-check") ? "Now take the module check to finish this module." : next.href === "/license/" ? "Check your license to see how close you are to your endorsement." : "Use the green Next button to start the next lesson."}</p>
          </div>}
          <p className="mt-1">Your miles and any badges are saved under My progress.</p>
          <div className="mt-4 grid gap-2 sm:flex sm:flex-wrap">
            {next && <Link href={next.href} className="btn btn-primary justify-center text-center">{next.label}</Link>}
            <Link href="/garage/" className="btn btn-quiet justify-center">See my progress</Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function LessonStatus({ lessonId }: { lessonId: string }) {
  const done = useProgress((s) => s.progress.lessons[lessonId]?.done);
  const hydrated = useProgress((s) => s.hydrated);
  if (!hydrated || !done) return null;
  return <span className="chip border-green text-green">Finished</span>;
}
