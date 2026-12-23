"use client";
// components/widgets/ExamGuess.tsx: "Who did better on the exam?" The student drags a bar to guess, then sees the
// result of a real experiment (Bastani et al., 2025). Used on Home and in Lesson 2.1. Finding out you guessed wrong
// teaches more than reading another statistic. Every number is from the paper.
import { useId, useState } from "react";
import { cx } from "@/lib/site";

const REAL = -17;
const LIMIT = 50;
const signed = (n: number) => (n > 0 ? `+${n}%` : n < 0 ? `−${Math.abs(n)}%` : "the same");
const spoken = (n: number) => (n === 0 ? "the same as students without AI" : `${Math.abs(n)}% ${n > 0 ? "better" : "worse"} than students without AI`);

/** One bar growing left (worse) or right (better) from the line for students who never had AI. */
function Bar({ label, value, tone, max = LIMIT }: { label: string; value: number; tone: string; max?: number }) {
  const width = (Math.min(Math.abs(value), max) / max) * 50;
  return (
    <div>
      <p className="flex justify-between gap-3 text-[0.95rem] font-semibold"><span>{label}</span><span className="shrink-0 font-code">{signed(value)}</span></p>
      <div className="relative mt-1 h-7 overflow-hidden rounded-sm bg-paper-3" aria-hidden>
        <span className={cx("absolute inset-y-0", tone)} style={{ width: `${width}%`, left: value < 0 ? `${50 - width}%` : "50%" }} />
        <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-ink" />
      </div>
    </div>
  );
}

export function ExamGuess({ source }: { source: React.ReactNode }) {
  const id = useId();
  const [guess, setGuess] = useState(0);
  const [moved, setMoved] = useState(false);
  const [shown, setShown] = useState(false);
  const off = Math.abs(guess - REAL);

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-5">
      <p className="font-display text-2xl font-black leading-tight">Who did better on the exam?</p>
      <p className="mt-3">Nearly 1,000 high school students practiced math. Some had plain GPT-4 to help. In practice, they did <strong>48% better</strong> than students with no AI. Then the AI was taken away for the exam.</p>
      <div className="mt-5"><Bar label="Practice, with GPT-4" value={48} tone="bg-blue" /></div>
      <div className="mt-4">
        <Bar label={shown ? "Your guess for the exam" : "Exam, without it: your guess"} value={guess} tone="bg-yellow" />
        {!shown && (
          <>
            <label htmlFor={id} className="mt-3 block text-sm text-ink-soft">Drag to guess how they did, compared with students who never had AI.</label>
            <input id={id} type="range" min={-LIMIT} max={LIMIT} step={1} value={guess} aria-valuetext={spoken(guess)} onChange={(e) => { setGuess(Number(e.target.value)); setMoved(true); }} />
            <p className="flex justify-between text-sm text-ink-soft" aria-hidden><span>Worse</span><span>Same</span><span>Better</span></p>
            <button type="button" className="btn btn-primary mt-3" disabled={!moved} onClick={() => setShown(true)}>Show what happened</button>
          </>
        )}
      </div>
      <div aria-live="polite">
        {shown && (
          <div className="animate-rise mt-4">
            <Bar label="What happened on the exam" value={REAL} tone="bg-red" />
            <p className="mt-4 text-lg"><strong>{off <= 5 ? "You nearly had it." : guess >= 0 ? "They did worse, not better." : guess > REAL ? "It was worse than you guessed." : "Worse, but not that bad."}</strong> The students who practiced with GPT-4 scored 17% lower than students who never had it. And they didn&apos;t notice: they didn&apos;t think they had learned less.</p>
            <p className="mt-3">A third group had an AI that gave hints and not answers. Their exam scores didn&apos;t drop. They didn&apos;t rise either.</p>
            <p className="mt-3 text-sm text-ink-soft">One school, one subject, and an exam right after practice, so this shows short-term results. {source}</p>
          </div>
        )}
      </div>
    </div>
  );
}
