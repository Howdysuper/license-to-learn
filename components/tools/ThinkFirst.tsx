"use client";
// components/tools/ThinkFirst.tsx: the Think-First Timer. Three minutes of your own thinking (notes stay on this
// device), then a learning-safe prompt built from what you wrote. Embodies the AI learning paradox lesson.
import { useEffect, useRef, useState } from "react";
import { useProgress } from "@/lib/progress/store";
import { useStored } from "@/lib/useStored";

const SAMPLE_PROMPT = "Should students be allowed to use phones during lunch? Take a side and give reasons.";
const NOTES_KEY = "ltl.thinkfirst.notes";

export function ThinkFirstTimer({ sample = false, seconds = 180 }: { sample?: boolean; seconds?: number }) {
  const [task, setTask] = useState(sample ? SAMPLE_PROMPT : "");
  const [notes, setNotes] = useStored(NOTES_KEY);
  const [left, setLeft] = useState(seconds);
  const [state, setState] = useState<"idle" | "running" | "done">("idle");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const dispatch = useProgress((s) => s.dispatch);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const start = () => {
    if (timer.current) clearInterval(timer.current);
    setState("running");
    setLeft(seconds);
    const end = Date.now() + seconds * 1000;
    timer.current = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        if (timer.current) clearInterval(timer.current);
        setState("done");
        dispatch({ type: "flag", flag: "think-first-done" });
        dispatch({ type: "tool", tool: "think-first" });
      }
    }, 250);
  };

  const mm = String(Math.floor(left / 60)).padStart(1, "0");
  const ss = String(left % 60).padStart(2, "0");
  const ideas = notes.split("\n").map((s) => s.trim()).filter(Boolean);
  const safePrompt = `I'm working on this task: "${task || "my assignment"}". Before asking you, I wrote my own ideas:\n${ideas.length ? ideas.map((i) => `- ${i}`).join("\n") : "- (my ideas)"}\nAct as a thinking partner. Tell me which of my ideas is strongest and which is weakest, and ask me one question that would push my thinking further. Don't write the answer for me.`;

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <label className="block">
        <span className="text-sm font-semibold">The task or question you&apos;re working on</span>
        <input className="field mt-1" value={task} onChange={(e) => setTask(e.target.value)} placeholder="Paste your assignment question" />
      </label>
      <div className="mt-4 grid items-start gap-5 md:grid-cols-[auto_minmax(0,1fr)]">
        <div className="grid place-items-center rounded-lg bg-asphalt px-6 py-5 text-on-dark">
          <p className="font-code text-5xl font-bold tabular-nums" role="timer" aria-live="off" aria-label={`${mm} minutes ${ss} seconds left`}>{mm}:{ss}</p>
          <p className="mt-1 text-sm text-on-dark-soft">{state === "running" ? "Think and jot. No AI yet." : state === "done" ? "Time! Now you've earned AI help." : "Three minutes, just you."}</p>
          {state !== "running" && (
            <button type="button" className="btn btn-yellow btn-sm mt-3" onClick={start}>{state === "done" ? "Start again" : "Start the timer"}</button>
          )}
        </div>
        <label className="block">
          <span className="text-sm font-semibold">Your own ideas, one per line (saved on this device)</span>
          <textarea className="field mt-1 min-h-40" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={"What do I already know?\nWhat's my first answer?\nWhat am I unsure about?"} />
        </label>
      </div>
      <div aria-live="polite">
        {state === "done" && (
          <div className="animate-rise mt-5 rounded-md border-2 border-green bg-green-tint p-4">
            <p className="font-display text-lg font-extrabold">Your learning-safe prompt</p>
            <p className="mt-2 whitespace-pre-wrap font-code text-[0.9rem]">{safePrompt}</p>
            <button type="button" className="btn btn-primary btn-sm mt-3" onClick={() => navigator.clipboard?.writeText(safePrompt)}>Copy prompt</button>
            <p className="mt-3 text-sm">Reflect: what did you notice when you tried first? Did you have more ideas than you expected?</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function ThinkFirstWidget() {
  return <ThinkFirstTimer sample />;
}
