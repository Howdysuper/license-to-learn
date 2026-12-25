"use client";
// components/lesson/LessonView.tsx: the interactive parts of a lesson page: the check questions (which award miles
// and finish the lesson), the Listen button (browser read-aloud) and the finish panel with the next stop.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Pause, Volume2 } from "lucide-react";
import type { Question } from "@/content/types";
import { useProgress } from "@/lib/progress/store";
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
      <div className="grid gap-4">
        {questions.map((q, i) => (
          <QuestionCard
            key={q.id}
            q={q}
            number={i + 1}
            solved={hydrated && !!lesson?.answered.includes(q.id)}
            onAttempt={(correct, revealed) => {
              dispatch({ type: "answer", lessonId, questionId: q.id, correct, revealed });
              if (correct && !revealed) setSolved((s) => (s.includes(q.id) ? s : [...s, q.id]));
            }}
          />
        ))}
      </div>
      {(alreadyDone || allSolved) && (
        <div className="animate-rise mt-6 rounded-lg border-2 border-green bg-green-tint p-5" aria-live="polite">
          <p className="font-display text-2xl font-black text-green">Lesson complete</p>
          <p className="mt-1">Your miles and any badges are saved under My progress.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {next && <Link href={next.href} className="btn btn-primary">{next.label}</Link>}
            <Link href="/garage/" className="btn btn-quiet">See my progress</Link>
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
