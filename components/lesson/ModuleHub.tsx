"use client";
// components/lesson/ModuleHub.tsx: a module's lesson list with live checkmarks, plus the module check
// (5 mixed questions from the Road Test bank). The check unlocks after all six lessons; 4 of 5 passes.
import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, Circle, Lock, X } from "lucide-react";
import { useProgress } from "@/lib/progress/store";
import { lessonHref, type LessonMeta } from "@/content/catalog";
import { BADGES } from "@/content/badges";
import { moduleCheckQuestions } from "@/content/roadtest";
import type { ModuleKey } from "@/lib/progress/model";
import { Sign } from "@/components/signs/Sign";
import { cx } from "@/lib/site";

export function ModuleStart({ lessons }: { lessons: LessonMeta[] }) {
  const finished = useProgress((s) => s.progress.lessons);
  const next = lessons.find((l) => !finished[l.id]?.done);
  return <Link href={next ? lessonHref(next.id) : "#module-check"} className="btn btn-yellow">{next ? (next === lessons[0] ? "Start with " : "Continue with ") + next.id : "Take the module check"}</Link>;
}

export function LessonList({ lessons }: { lessons: LessonMeta[] }) {
  const p = useProgress((s) => s.progress);
  const hydrated = useProgress((s) => s.hydrated);
  // The first unfinished lesson is the next stop. Marked only after saved progress loads, so it never flickers.
  const nextId = hydrated ? lessons.find((l) => !p.lessons[l.id]?.done)?.id : undefined;
  return (
    <ol className="divide-y divide-rule border-y-2 border-ink">
      {lessons.map((l) => {
        const done = !!p.lessons[l.id]?.done;
        const next = l.id === nextId;
        const badge = BADGES.find((b) => "lessonDone" in b.when ? b.when.lessonDone === l.id : "lessonPerfect" in b.when ? b.when.lessonPerfect === l.id : b.href === lessonHref(l.id));
        return (
          <li key={l.id}>
            <Link href={lessonHref(l.id)} aria-current={next ? "step" : undefined} className={cx("grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-4 pl-3 pr-1 text-ink no-underline hover:bg-paper-2 sm:grid-cols-[2rem_3rem_minmax(0,1fr)_auto_auto] sm:gap-x-4 sm:pl-4", next && "bg-yellow-tint shadow-[inset_0.375rem_0_0_0_var(--bus-yellow)]")}>
              {done ? <CheckCircle2 size={26} className="shrink-0 text-green" aria-hidden /> : <Circle size={26} className="shrink-0 text-ink-soft" aria-hidden />}
              <span className="sr-only">{done ? "Finished: " : next ? "Next stop, not finished: " : "Not finished: "}</span>
              <span className="hidden font-code font-bold text-ink-soft sm:block">{l.id}</span>
              <span className="min-w-0">
                <span className="block font-display text-xl font-extrabold leading-snug">{l.title}</span>
                {next && <span className="mt-1 inline-flex items-center rounded-full border border-ink bg-yellow px-2.5 py-0.5 text-sm font-bold text-ink">Next stop</span>}
              </span>
              <span className="text-sm text-ink-soft">{l.minutes} min</span>
              {badge ? (
                // The words on a sign this small cannot be read, so its name is beside it.
                <span className="hidden items-center justify-end gap-3 sm:flex sm:w-11 lg:w-60">
                  <span aria-hidden className="hidden text-right text-sm text-ink-soft lg:block">{badge.name} badge</span>
                  <Sign shape={badge.shape} lines={badge.signText} size={44} label={`Earns the ${badge.name} badge`} />
                </span>
              ) : <span className="hidden sm:block sm:w-11 lg:w-60" />}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function ModuleCheck({ module, number, lessonIds }: { module: ModuleKey; number: 1 | 2 | 3; lessonIds: string[] }) {
  const p = useProgress((s) => s.progress);
  const hydrated = useProgress((s) => s.hydrated);
  const dispatch = useProgress((s) => s.dispatch);
  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => moduleCheckQuestions(number, 5), [number, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<number | null>(null);

  const unlocked = hydrated && lessonIds.every((id) => p.lessons[id]?.done);
  const passed = p.moduleChecks[module]?.passed;

  if (!unlocked) {
    const left = lessonIds.filter((id) => !p.lessons[id]?.done).length;
    return (
      <p className="flex items-center gap-3 rounded-md bg-paper-2 px-4 py-3">
        <Lock size={20} aria-hidden /> The module check unlocks after all six lessons. {hydrated ? `${left} to go.` : ""}
      </p>
    );
  }

  const submit = () => {
    const score = questions.filter((q) => answers[q.id] === q.answer).length;
    setResult(score);
    dispatch({ type: "moduleCheck", module, score, total: questions.length });
  };

  return (
    <div>
      {passed && result === null && <p className="mb-4 rounded-md bg-green-tint px-4 py-3 font-semibold">You passed this module check (best {p.moduleChecks[module]?.best}%). You can take it again for practice.</p>}
      <ol className="grid gap-4">
        {questions.map((q, i) => (
          <li key={q.id}>
            <fieldset className="rounded-lg border-2 border-ink bg-sign-white p-5">
              <legend className="float-left mb-3 w-full font-display text-lg font-extrabold leading-snug"><span className="text-ink-soft">{i + 1}.</span> {q.prompt}</legend>
              <div className="mt-3 grid gap-2">
                {q.options.map((o, j) => {
                  const show = result !== null;
                  const right = show && j === q.answer;
                  const wrong = show && answers[q.id] === j && j !== q.answer;
                  const checked = answers[q.id] === j;
                  return (
                    <label key={j} className={cx("flex min-h-12 items-center gap-3 rounded-md border-2 px-3 py-2.5 transition-colors", right ? "border-green bg-green-tint" : wrong ? "border-red bg-red-tint" : checked ? "border-ink bg-paper-2" : "border-rule-strong", !show && "cursor-pointer hover:border-ink", show && "cursor-default")}>
                      <input type="radio" className="peer absolute z-[1] h-6 w-6 cursor-pointer opacity-0 disabled:cursor-default" name={`${module}-${q.id}`} disabled={show} checked={checked} onChange={() => setAnswers((a) => ({ ...a, [q.id]: j }))} />
                      <span aria-hidden className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 bg-sign-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green", right ? "border-green" : wrong ? "border-red" : checked ? "border-ink" : "border-ink-soft")}>
                        {checked && !wrong && <span className={cx("h-3 w-3 rounded-full", right ? "bg-green" : "bg-ink")} />}
                      </span>
                      <span className="flex-1 leading-snug">{o}</span>
                      {right && <Check size={22} className="shrink-0 text-green" aria-label="Correct answer" />}
                      {wrong && <X size={22} className="shrink-0 text-red" aria-label="Not this one" />}
                    </label>
                  );
                })}
              </div>
              {result !== null && <p className="mt-3 text-ink-soft">{q.why} <Link href={lessonHref(q.lesson)}>Review lesson {q.lesson}</Link></p>}
            </fieldset>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex flex-wrap items-center gap-3" aria-live="polite">
        {result === null ? (
          <button type="button" className="btn btn-primary" onClick={submit} disabled={Object.keys(answers).length < questions.length}>Submit module check</button>
        ) : (
          <>
            <p className="text-lg font-semibold">{result} of {questions.length} correct. {result >= 4 ? "Module check passed." : "You need 4 of 5. Review the linked lessons and try again."}</p>
            <button type="button" className="btn btn-quiet" onClick={() => { setResult(null); setAnswers({}); setSeed((s) => s + 1); }}>Try a new set</button>
          </>
        )}
      </div>
    </div>
  );
}
