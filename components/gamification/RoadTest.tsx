"use client";
// components/gamification/RoadTest.tsx: the Road Test. 20 scenario questions drawn from all three modules
// (at least 6 each), feedback after submitting, pass at 80%, links back to missed lessons, license unlock celebration.
import { useMemo, useState } from "react";
import Link from "next/link";
import { drawRoadTest } from "@/content/roadtest";
import { lessonHref, lessonMeta } from "@/content/catalog";
import { useProgress } from "@/lib/progress/store";
import { PASS_MARK, STAGE_INFO } from "@/lib/progress/rules";
import { Sign } from "@/components/signs/Sign";
import { cx } from "@/lib/site";

function Confetti() {
  const reduce = useProgress((s) => s.progress.settings.reduceMotion);
  const pieces = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ left: (i * 37) % 100, delay: (i % 10) * 0.12, drift: ((i * 53) % 120) - 60, color: ["var(--bus-yellow)", "var(--guide-green)", "var(--route-blue)", "var(--stop-red)"][i % 4], dur: 2.4 + (i % 5) * 0.3 })), []);
  if (reduce) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden">
      {pieces.map((p, i) => (
        <span key={i} className="absolute top-0 block h-3 w-2 rounded-[1px]" style={{ left: `${p.left}%`, background: p.color, animation: `confetti-fall ${p.dur}s ${p.delay}s cubic-bezier(0.22,1,0.36,1) forwards`, ["--drift" as string]: `${p.drift}px` }} />
      ))}
    </div>
  );
}

export function RoadTest() {
  const p = useProgress((s) => s.progress);
  const hydrated = useProgress((s) => s.hydrated);
  const dispatch = useProgress((s) => s.dispatch);
  const [round, setRound] = useState(0);
  const [started, setStarted] = useState(false);
  const questions = useMemo(() => (started ? drawRoadTest(20, 6) : []), [started, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [score, setScore] = useState<number | null>(null);
  const [unlocked, setUnlocked] = useState(false);

  const lessonsDone = Object.values(p.lessons).filter((l) => l.done).length;

  const submit = () => {
    const correct = questions.filter((q) => answers[q.id] === q.answer).length;
    const pct = Math.round((correct / questions.length) * 100);
    const wasFull = p.stage === "full";
    const rewards = dispatch({ type: "roadTest", score: pct });
    setScore(pct);
    setUnlocked(rewards.some((r) => r.kind === "stage" && r.stage === "full") || (!wasFull && pct >= PASS_MARK));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const retake = () => {
    setAnswers({});
    setScore(null);
    setUnlocked(false);
    setRound((r) => r + 1);
    window.scrollTo({ top: 0 });
  };

  if (!started) {
    return (
      <div className="rounded-lg border-2 border-ink bg-sign-white p-6">
        <ul className="grid gap-2 text-lg">
          <li>20 questions, mixed from all three modules (at least 6 from each).</li>
          <li>Pass with 80% or more. Scenarios, not trivia.</li>
          <li>Feedback comes after you submit, with links to review any lesson you missed.</li>
          <li>Retake as often as you like; each attempt draws a fresh mix.</li>
        </ul>
        {hydrated && lessonsDone < 18 && <p className="mt-4 rounded-md bg-yellow-tint px-3 py-2">You&apos;ve finished {lessonsDone} of 18 lessons. You can take the test any time, but the Full AI License also needs all three modules and three labs.</p>}
        {hydrated && p.roadTest && <p className="mt-4">Your best so far: <strong>{p.roadTest.best}%</strong> in {p.roadTest.attempts} {p.roadTest.attempts === 1 ? "attempt" : "attempts"}.</p>}
        <button type="button" className="btn btn-primary mt-6" onClick={() => setStarted(true)}>Start the Road Test</button>
      </div>
    );
  }

  const missed = score !== null ? questions.filter((q) => answers[q.id] !== q.answer) : [];
  const missedLessons = [...new Set(missed.map((q) => q.lesson))];

  return (
    <div>
      {score !== null && (
        <div className={cx("animate-rise mb-8 rounded-lg border-2 p-6", score >= PASS_MARK ? "border-green bg-green-tint" : "border-red bg-red-tint")} aria-live="polite">
          {unlocked && <Confetti />}
          <div className="flex flex-wrap items-center gap-6">
            {score >= PASS_MARK && <span className="animate-stamp"><Sign shape="pennant" gold lines={["LICENSED"]} size={110} label="Licensed badge" /></span>}
            <div>
              <p className="font-display text-4xl font-black">{score}%</p>
              <p className="mt-1 text-lg">{score >= PASS_MARK ? `Passed. ${p.stage === "full" ? "Your Full AI License is ready." : `Road Test passed. ${STAGE_INFO[p.stage].next}`}` : `You need ${PASS_MARK}% to pass. Review the lessons below, then retake.`}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href="/license/" className="btn btn-primary">See my license</Link>
                <button type="button" className="btn btn-quiet bg-sign-white" onClick={retake}>Retake with new questions</button>
              </div>
            </div>
          </div>
          {missedLessons.length > 0 && (
            <div className="mt-5">
              <p className="font-semibold">Review these lessons:</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {missedLessons.map((id) => <li key={id}><Link href={lessonHref(id)} className="chip no-underline">{id} {lessonMeta(id)?.title}</Link></li>)}
              </ul>
            </div>
          )}
        </div>
      )}
      <ol className="grid gap-4">
        {questions.map((q, i) => (
          <li key={q.id}>
            <fieldset className="rounded-lg border-2 border-ink bg-sign-white p-5">
              <legend className="float-left mb-3 w-full font-display text-lg font-extrabold leading-snug"><span className="text-ink-soft">{i + 1}.</span> {q.prompt}</legend>
              <div className="clear-both grid gap-2">
                {q.options.map((o, j) => {
                  const show = score !== null;
                  const right = show && j === q.answer;
                  const wrong = show && answers[q.id] === j && j !== q.answer;
                  return (
                    <label key={j} className={cx("flex min-h-11 items-center gap-3 rounded-md border-2 px-3 py-2", right ? "border-green bg-green-tint" : wrong ? "border-red bg-red-tint" : answers[q.id] === j ? "border-ink bg-paper-2" : "border-rule-strong")}>
                      <input type="radio" name={q.id} disabled={show} checked={answers[q.id] === j} onChange={() => setAnswers((a) => ({ ...a, [q.id]: j }))} />
                      {o}
                    </label>
                  );
                })}
              </div>
              {score !== null && <p className="mt-3 text-ink-soft">{q.why} <Link href={lessonHref(q.lesson)}>Lesson {q.lesson}</Link></p>}
            </fieldset>
          </li>
        ))}
      </ol>
      {score === null && (
        <div className="sticky bottom-4 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_var(--asphalt)]">
          <p className="font-semibold">{Object.keys(answers).length} of {questions.length} answered</p>
          <button type="button" className="btn btn-primary" disabled={Object.keys(answers).length < questions.length} onClick={submit}>Submit the Road Test</button>
        </div>
      )}
    </div>
  );
}
