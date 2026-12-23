"use client";
// components/labs/PromptGym.tsx: Lab L5. Coach eight weak school prompts into strong ones. The C.R.A.F.T. rubric
// engine scores each rewrite (no AI call), and pre-written sample responses show what changes. Pass 5 of 8 to finish.
import { useEffect, useState } from "react";
import { Check, Circle } from "lucide-react";
import { GYM_TASKS, PART_LABELS, scorePrompt, taskPassed, type CraftPart } from "@/lib/labs/craft";
import { useProgress } from "@/lib/progress/store";
import { LabShell } from "./LabShell";
import { cx } from "@/lib/site";

const GOAL = 5;

export function PromptGym() {
  const [i, setI] = useState(0);
  const [drafts, setDrafts] = useState<string[]>(GYM_TASKS.map(() => ""));
  const [show, setShow] = useState<"weak" | "strong">("weak");
  const dispatch = useProgress((s) => s.dispatch);
  const task = GYM_TASKS[i];
  const r = scorePrompt(drafts[i]);
  const passed = GYM_TASKS.map((t, k) => taskPassed(t, scorePrompt(drafts[k])));
  const passCount = passed.filter(Boolean).length;

  useEffect(() => {
    if (r.score === 5 && !r.doesWork) dispatch({ type: "flag", flag: "prompt-perfect" });
  }, [r.score, r.doesWork, dispatch]);
  useEffect(() => {
    if (passCount > 0) dispatch({ type: "lab", labId: "prompt-gym", score: passCount, goalReached: passCount >= GOAL });
  }, [passCount, dispatch]);

  return (
    <LabShell
      id="prompt-gym"
      step={passCount === 0 ? 1 : passCount < GOAL ? 2 : 4}
      steps={["Read the weak prompt", "Rewrite it with C.R.A.F.T.", "Compare sample responses", `Pass ${GOAL} of 8 tasks`]}
      privacy="Your prompts are scored on this page by simple rules. Nothing is sent to any AI service."
      reflection="Which part of C.R.A.F.T. did you keep forgetting? What does it change in the answer?"
      explain={
        <>
          <p>The gym doesn&apos;t use a chatbot. A small <strong>rubric engine</strong> looks for the five C.R.A.F.T. parts with word patterns: context words like &ldquo;I&apos;m in 10th grade,&rdquo; a role like &ldquo;act as a tutor,&rdquo; an action verb, a format, and a tone.</p>
          <p>That&apos;s deliberate. There&apos;s no account, no cost, and the same prompt always gets the same score. The sample responses were written for this lab to show the typical difference a strong prompt makes.</p>
          <p>Word patterns can be wrong. If the gym misses something you wrote, that&apos;s a real limit of rules people write by hand (Lesson 1.1).</p>
          <p>A prompt can have all five parts and still ask the AI to do your homework. The gym fails those, whatever else they say.</p>
          <p>Tasks marked <em>learning boundary</em> also need a line like &ldquo;don&apos;t give me the answer,&rdquo; because those tasks are where AI most easily replaces your thinking.</p>
        </>
      }
    >
      <ol className="flex flex-wrap gap-2" aria-label="Tasks">
        {GYM_TASKS.map((t, k) => (
          <li key={t.id}>
            <button type="button" onClick={() => { setI(k); setShow("weak"); }} aria-current={k === i ? "step" : undefined} className={cx("btn btn-sm", k === i ? "btn-secondary bg-ink text-paper" : passed[k] ? "border-green bg-green-tint" : "btn-quiet")}>
              {k + 1}. {t.subject}{passed[k] ? " ✓" : ""}
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-5 rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-6">
        <p className="text-ink-soft">Task {i + 1}: {task.goal}{task.needsBoundary ? " (needs a learning boundary)" : ""}</p>
        <p className="mt-2 text-lg">Weak prompt: <span className="rounded-sm bg-red-tint px-2 py-0.5 font-code">{task.weak}</span></p>
        <label className="mt-4 block">
          <span className="text-sm font-semibold">Your stronger prompt</span>
          <textarea className="field mt-1" value={drafts[i]} onChange={(e) => setDrafts((d) => d.map((x, k) => (k === i ? e.target.value : x)))} placeholder="I'm a ... Act as a ... Please ... in ... Keep it ..." />
        </label>
        <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <ul className="grid content-start gap-1.5" aria-label="Rubric">
            {(Object.keys(PART_LABELS) as CraftPart[]).map((k) => (
              <li key={k} className="flex items-center gap-2">
                {r.parts[k] ? <Check size={18} className="text-green" aria-hidden /> : <Circle size={18} className="text-ink-soft" aria-hidden />}
                <span className={r.parts[k] ? "font-semibold" : "text-ink-soft"}>{PART_LABELS[k]}</span>
              </li>
            ))}
            <li className="flex items-center gap-2 border-t border-rule pt-1.5">
              {r.boundary ? <Check size={18} className="text-green" aria-hidden /> : <Circle size={18} className="text-ink-soft" aria-hidden />}
              <span className={r.boundary ? "font-semibold" : "text-ink-soft"}>Learning boundary{task.needsBoundary ? " (required)" : " (optional)"}</span>
            </li>
            <li className="mt-2 font-display text-2xl font-black" aria-live="polite">{r.score}/5 {taskPassed(task, r) ? <span className="text-green">Passed</span> : null}</li>
            {r.doesWork && <li className="rounded-md bg-red-tint px-3 py-2"><strong>Not yet.</strong> {r.doesWork} Ask for a quiz, a hint or a critique instead.</li>}
            {!r.doesWork && r.score >= 4 && drafts[i] && !task.topic.test(drafts[i]) && <li className="rounded-md bg-paper-2 px-3 py-2">Good shape, but it isn&apos;t about this task yet.</li>}
            {!r.doesWork && r.score >= 4 && task.needsBoundary && !r.boundary && <li className="rounded-md bg-paper-2 px-3 py-2">Add a learning boundary about the answer, like &ldquo;don&apos;t tell me until I try.&rdquo;</li>}
            {drafts[i] && !r.doesWork && r.tips[0] && <li className="text-sm text-ink-soft">Tip: {r.tips[0]}</li>}
          </ul>
          <div>
            <div className="flex gap-2" role="tablist" aria-label="Sample responses">
              <button type="button" role="tab" aria-selected={show === "weak"} onClick={() => setShow("weak")} className={cx("btn btn-sm", show === "weak" ? "btn-secondary bg-ink text-paper" : "btn-quiet")}>Typical answer to the weak prompt</button>
              <button type="button" role="tab" aria-selected={show === "strong"} onClick={() => setShow("strong")} disabled={!taskPassed(task, r)} className={cx("btn btn-sm", show === "strong" ? "btn-secondary bg-ink text-paper" : "btn-quiet")}>To a strong prompt</button>
            </div>
            <p role="tabpanel" className="mt-2 rounded-md bg-paper-2 p-3 text-[0.95rem]">{show === "weak" ? task.weakResponse : task.strongResponse}</p>
            {!taskPassed(task, r) && <p className="mt-2 text-sm text-ink-soft">Pass this task to unlock the strong-prompt sample.</p>}
          </div>
        </div>
      </div>
      <p className="mt-4 text-lg font-semibold" aria-live="polite">{passCount} of 8 passed. {passCount >= GOAL ? "Lab complete!" : `Pass ${GOAL - passCount} more to finish.`}</p>
    </LabShell>
  );
}
