"use client";
// components/widgets/PromptBuilder.tsx: Lesson 2.2. Fill the five C.R.A.F.T. fields and watch the prompt assemble;
// the rubric engine scores it live. A full score earns the Prompt Exit 1 badge.
import { useEffect, useMemo, useState } from "react";
import { Check, Circle } from "lucide-react";
import { PART_LABELS, scorePrompt, type CraftPart } from "@/lib/labs/craft";
import { useProgress } from "@/lib/progress/store";

const FIELDS: { key: CraftPart; label: string; placeholder: string }[] = [
  { key: "context", label: "Context: what's going on?", placeholder: "I'm a 9th grader studying for a biology test on photosynthesis" },
  { key: "role", label: "Role: who should the AI be?", placeholder: "Act as a patient tutor" },
  { key: "ask", label: "Ask: what exactly do you want?", placeholder: "Quiz me on the light reactions and the Calvin cycle" },
  { key: "format", label: "Format: what should it look like?", placeholder: "4 questions, one at a time" },
  { key: "tone", label: "Tone: how should it sound?", placeholder: "Friendly and encouraging, and don't give me the answer until I try" },
];

export default function PromptBuilder() {
  const [vals, setVals] = useState<Record<CraftPart, string>>({ context: "", role: "", ask: "", format: "", tone: "" });
  const dispatch = useProgress((s) => s.dispatch);
  const assembled = FIELDS.map((f) => vals[f.key].trim()).filter(Boolean).map((s) => (/[.!?]$/.test(s) ? s : s + ".")).join(" ");
  const r = useMemo(() => scorePrompt(assembled), [assembled]);

  useEffect(() => {
    if (r.score === 5 && !r.doesWork) dispatch({ type: "flag", flag: "prompt-perfect" });
  }, [r.score, r.doesWork, dispatch]);

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="grid gap-3">
          {FIELDS.map((f) => (
            <label key={f.key} className="block">
              <span className="text-sm font-semibold">{f.label}</span>
              <input className="field mt-1" value={vals[f.key]} placeholder={f.placeholder} onChange={(e) => setVals((v) => ({ ...v, [f.key]: e.target.value }))} />
            </label>
          ))}
          <button type="button" className="btn btn-quiet btn-sm justify-self-start" onClick={() => setVals(Object.fromEntries(FIELDS.map((f) => [f.key, f.placeholder])) as Record<CraftPart, string>)}>Fill with an example</button>
        </div>
        <div>
          <p className="text-sm font-semibold">Your assembled prompt</p>
          <p className="mt-1 min-h-28 rounded-md bg-paper-2 p-3 font-code text-[0.92rem]">{assembled || "Start typing in the fields..."}</p>
          <ul className="mt-4 grid gap-1.5" aria-label="C.R.A.F.T. checklist">
            {(Object.keys(PART_LABELS) as CraftPart[]).map((k) => (
              <li key={k} className="flex items-center gap-2">
                {r.parts[k] ? <Check size={18} className="text-green" aria-hidden /> : <Circle size={18} className="text-ink-soft" aria-hidden />}
                <span className={r.parts[k] ? "font-semibold" : "text-ink-soft"}>{PART_LABELS[k]}</span>
                <span className="sr-only">{r.parts[k] ? "present" : "missing"}</span>
              </li>
            ))}
            <li className="mt-1 flex items-center gap-2 border-t border-rule pt-2">
              {r.boundary ? <Check size={18} className="text-green" aria-hidden /> : <Circle size={18} className="text-ink-soft" aria-hidden />}
              <span className={r.boundary ? "font-semibold" : "text-ink-soft"}>Bonus: learning boundary (&ldquo;don&apos;t give me the answer&rdquo;)</span>
            </li>
          </ul>
          <p className="mt-3 font-display text-2xl font-black" aria-live="polite">{r.score}/5</p>
          {r.doesWork && <p className="mt-1 rounded-md bg-red-tint px-3 py-2">{r.doesWork} Ask for a quiz, a hint or a critique instead.</p>}
          {r.tips[0] && assembled && <p className="mt-1 text-sm text-ink-soft">Tip: {r.tips[0]}</p>}
        </div>
      </div>
    </div>
  );
}
