"use client";
// components/lesson/QuestionCard.tsx: one multiple-choice check question with instant feedback.
// Reports each attempt (first try, retry or revealed) so the engine can award miles fairly and schedule Pit Stops.
// A question solved on an earlier visit still shows its answer, and can be tried again for practice.
// Choices are shuffled. Seeing the answer does not finish the question: it comes back in a new order to answer.
import { useId, useState } from "react";
import { Check, X } from "lucide-react";
import type { Question } from "@/content/types";
import { useShuffledQuestion } from "@/lib/quiz";
import { cx } from "@/lib/site";

type Props = {
  q: Question;
  number?: number;
  onAttempt?: (correct: boolean, revealed: boolean) => void;
  /** True if this reader already solved it, on this visit or an earlier one. */
  solved?: boolean;
  guided?: boolean;
};

export function QuestionCard({ q: source, number, onAttempt, guided, solved = false }: Props) {
  const uid = useId();
  const [round, setRound] = useState(0);
  const q = useShuffledQuestion(source, round);
  const [choice, setChoice] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [wrongs, setWrongs] = useState<number[]>([]);
  // Nothing pressed yet, but it was solved before: show it solved.
  const kept = solved && submitted === null && round === 0;
  const correct = kept || submitted === q.answer;
  const finished = correct || revealed;

  const submit = () => {
    if (choice === null || finished) return;
    setSubmitted(choice);
    const ok = choice === q.answer;
    if (!ok) setWrongs((w) => [...w, choice]);
    onAttempt?.(ok, false);
  };
  const reveal = () => {
    setRevealed(true);
    setSubmitted(q.answer);
    setChoice(q.answer);
    onAttempt?.(true, true);
  };
  const askAgain = () => {
    setRound((r) => r + 1);
    setChoice(null);
    setSubmitted(null);
    setRevealed(false);
    setWrongs([]);
  };

  return (
    <fieldset className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <legend className="sr-only">Question {number}</legend>
      <p className="font-display text-lg font-extrabold leading-snug" id={`${uid}-q`}>
        {number ? <span className="mr-2 text-ink-soft">{number}.</span> : null}
        {q.prompt}
      </p>
      <div role="radiogroup" aria-labelledby={`${uid}-q`} className="mt-4 grid gap-2">
        {q.options.map((opt, i) => {
          const isWrong = wrongs.includes(i);
          const isRight = finished && i === q.answer;
          const checked = kept ? i === q.answer : choice === i;
          return (
            <label key={i} className={cx("flex min-h-12 items-center gap-3 rounded-md border-2 px-3 py-2.5 transition-colors", isRight ? "border-green bg-green-tint" : isWrong ? "border-red bg-red-tint" : checked ? "border-ink bg-paper-2" : "border-rule-strong", !finished && "cursor-pointer hover:border-ink", finished && "cursor-default")}>
              <input type="radio" className="peer absolute z-[1] h-6 w-6 cursor-pointer opacity-0 disabled:cursor-default" name={`${uid}-opt`} checked={checked} disabled={finished || isWrong} onChange={() => setChoice(i)} />
              <span aria-hidden className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 bg-sign-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green", isRight ? "border-green" : isWrong ? "border-red" : checked ? "border-ink" : "border-ink-soft")}>
                {checked && !isWrong && <span className={cx("h-3 w-3 rounded-full", isRight ? "bg-green" : "bg-ink")} />}
              </span>
              <span className="flex-1 leading-snug">{opt}</span>
              {isRight && <Check size={22} className="shrink-0 text-green" aria-label="Correct answer" />}
              {isWrong && <X size={22} className="shrink-0 text-red" aria-label="Not this one" />}
            </label>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!finished && (
          <button type="button" className="btn btn-primary" onClick={submit} disabled={choice === null || wrongs.includes(choice)}>
            Check answer
          </button>
        )}
        {!finished && wrongs.length > 0 && (
          <button type="button" className="btn btn-quiet" onClick={reveal}>
            Show me the answer (no miles)
          </button>
        )}
        {revealed && (
          <button type="button" className="btn btn-primary" onClick={askAgain}>
            Now you try it, shuffled
          </button>
        )}
        {kept && (
          <button type="button" className="btn btn-quiet" onClick={askAgain}>
            Practice it again, shuffled
          </button>
        )}
      </div>
      <div aria-live="polite">
        {(submitted !== null || kept) && (
          <p className={cx("mt-3 rounded-md px-3 py-2", correct && !revealed ? "bg-green-tint" : revealed ? "bg-paper-2" : "bg-red-tint")}>
            <strong>{kept ? "You got this one right. " : correct && !revealed ? (wrongs.length || round > 0 ? "Right on the retry. " : "Right on the first try. ") : revealed ? "Here's the answer. " : "Not quite. "}</strong>
            {finished ? q.why : (q.hint ?? "Think about the idea in the lesson behind it.")}
            {guided && revealed && <span className="mt-1 block"><strong>Wendy:</strong> This one still counts as unfinished. Press “Now you try it, shuffled” and answer it yourself.</span>}
            {guided && !finished && <span className="mt-1 block"><strong>Wendy:</strong> Choose a different answer above, then press Check answer again.</span>}
            {!finished && <span className="mt-1 block text-sm text-ink-soft">You&apos;ll see this one again in a quick review.</span>}
          </p>
        )}
      </div>
    </fieldset>
  );
}
