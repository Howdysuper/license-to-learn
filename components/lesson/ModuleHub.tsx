"use client";
// components/lesson/ModuleHub.tsx: a module's lesson list with live checkmarks, plus the module check
// (5 mixed questions from the Road Test bank). The check unlocks after all six lessons; 4 of 5 passes.
import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, Lock } from "lucide-react";
import { useProgress } from "@/lib/progress/store";
import { lessonHref, type LessonMeta } from "@/content/catalog";
import { BADGES } from "@/content/badges";
import { moduleCheckQuestions } from "@/content/roadtest";
import type { ModuleKey } from "@/lib/progress/model";
import { Sign } from "@/components/signs/Sign";

export function LessonList({ lessons }: { lessons: LessonMeta[] }) {
  const p = useProgress((s) => s.progress);
  return (
    <ol className="divide-y divide-rule border-y-2 border-ink">
      {lessons.map((l) => {
        const done = !!p.lessons[l.id]?.done;
        const badge = BADGES.find((b) => "lessonDone" in b.when ? b.when.lessonDone === l.id : "lessonPerfect" in b.when ? b.when.lessonPerfect === l.id : b.href === lessonHref(l.id));
        return (
          <li key={l.id}>
            <Link href={lessonHref(l.id)} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-4 py-4 text-ink no-underline hover:bg-paper-2 sm:grid-cols-[2rem_3rem_minmax(0,1fr)_auto_auto]">
              {done ? <CheckCircle2 size={26} className="text-green" aria-label="Finished" /> : <Circle size={26} className="text-ink-soft" aria-label="Not finished" />}
              <span className="hidden font-code font-bold text-ink-soft sm:block">{l.id}</span>
              <span className="font-display text-xl font-extrabold">{l.title}</span>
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
                  return (
                    <label key={j} className={`flex min-h-11 items-center gap-3 rounded-md border-2 px-3 py-2 ${right ? "border-green bg-green-tint" : wrong ? "border-red bg-red-tint" : "border-rule-strong"}`}>
                      <input type="radio" name={`${module}-${q.id}`} disabled={show} checked={answers[q.id] === j} onChange={() => setAnswers((a) => ({ ...a, [q.id]: j }))} />
                      {o}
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
