"use client";
// components/labs/BiasLab.tsx: Lab L6 Bias Garage (and its Lesson 3.3 preview). Predict whether adding more Group 2
// students closes the approval gap, test it (it doesn't), then find what does and explain why.
import { useMemo, useState } from "react";
import Link from "next/link";
import { runBiasLab, type BiasSettings } from "@/lib/labs/bias";
import { useProgress } from "@/lib/progress/store";
import { LabShell } from "./LabShell";
import { cx } from "@/lib/site";

const START: BiasSettings = { useZip: true, shareGroup2: 0.15, fairLabels: false };

function Bars({ rate1, rate2 }: { rate1: number; rate2: number }) {
  return (
    <div className="grid gap-3">
      {[["Group 1", rate1, "var(--route-blue)"], ["Group 2", rate2, "var(--bus-yellow)"]].map(([label, v, color]) => (
        <div key={label as string}>
          <p className="flex justify-between text-sm font-semibold"><span>{label} approved</span><span className="font-code">{v}%</span></p>
          <div className="mt-1 h-6 overflow-hidden rounded-sm bg-paper-3" aria-hidden>
            <div className="h-full origin-left transition-transform duration-300" style={{ transform: `scaleX(${(v as number) / 100})`, background: color as string }} />
          </div>
        </div>
      ))}
    </div>
  );
}

const PREDICTIONS = ["Yes, it closes the gap", "It closes about half of it", "No, the gap stays the same"];
const REASONS = [
  { text: "It copied the old decisions, and those were unfair", right: true },
  { text: "It needed far more students from Group 2 than that", right: false },
  { text: "It was told which group each of the students is in", right: false },
];

function Controls({ s, set, full, locked = false }: { s: BiasSettings; set: (p: Partial<BiasSettings>) => void; full: boolean; locked?: boolean }) {
  return (
    <div className="grid gap-4">
      <label className="block">
        <span className="flex justify-between text-sm font-semibold"><span>Training data from Group 2</span><span className="font-code">{Math.round(s.shareGroup2 * 100)}%</span></span>
        <input type="range" min={0.1} max={0.5} step={0.05} value={s.shareGroup2} onChange={(e) => set({ shareGroup2: Number(e.target.value) })} />
      </label>
      <label className={cx("flex items-start gap-3", locked && "opacity-60")}>
        <input type="checkbox" className="mt-1" disabled={locked} checked={!s.useZip} onChange={(e) => set({ useZip: !e.target.checked })} />
        <span><span className="block font-semibold">Remove the zip-code feature</span><span className="block text-sm text-ink-soft">Zip zone A is mostly Group 1, so it works as a proxy for group.</span></span>
      </label>
      {full && (
        <label className={cx("flex items-start gap-3", locked && "opacity-60")}>
          <input type="checkbox" className="mt-1" disabled={locked} checked={s.fairLabels} onChange={(e) => set({ fairLabels: e.target.checked })} />
          <span><span className="block font-semibold">Relabel the past decisions</span><span className="block text-sm text-ink-soft">People review each old case again, using grades and essays only.</span></span>
        </label>
      )}
    </div>
  );
}

function useBias(initial: BiasSettings) {
  const [s, setS] = useState(initial);
  const r = useMemo(() => runBiasLab(s), [s]);
  return { s, set: (p: Partial<BiasSettings>) => setS((o) => ({ ...o, ...p })), r };
}

export function BiasMini() {
  const { s, set, r } = useBias(START);
  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <div className="grid gap-6 md:grid-cols-2">
        <Controls s={s} set={set} full={false} />
        <div aria-live="polite">
          <Bars rate1={r.rate1} rate2={r.rate2} />
          <p className="mt-3 text-lg">Approval gap: <strong className={r.gap < 5 ? "text-green" : "text-red"}>{r.gap} points</strong></p>
          {s.useZip && s.shareGroup2 >= 0.4 && <p className="mt-2 rounded-md bg-yellow-tint px-3 py-2">More Group 2 students, same gap. The model is still copying unfair decisions, and there are now more of them to copy.</p>}
          <p className="mt-1 text-sm text-ink-soft">All applicants are synthetic. The full lab adds a third lever and an accuracy trade-off.</p>
        </div>
      </div>
      <Link href="/test-track/bias-lab/" className="btn btn-quiet btn-sm mt-4">Open the full Bias Garage</Link>
    </div>
  );
}

export function BiasLab() {
  const { s, set, r } = useBias(START);
  const dispatch = useProgress((st) => st.dispatch);
  const [guess, setGuess] = useState<number | null>(null);
  const [tested, setTested] = useState(false);
  const [fixed, setFixed] = useState(false);
  const [reason, setReason] = useState<number | null>(null);
  const explained = reason !== null && REASONS[reason].right;
  const step = guess === null ? 1 : !tested ? 2 : !fixed ? 3 : !explained ? 4 : 5;

  const change = (patch: Partial<BiasSettings>) => {
    const next = { ...s, ...patch };
    set(patch);
    if (next.shareGroup2 >= 0.5) setTested(true);
    if (tested && runBiasLab(next).gap < 5) setFixed(true);
  };
  const explain = (i: number) => {
    setReason(i);
    if (REASONS[i].right) dispatch({ type: "lab", labId: "bias-lab", score: 100, goalReached: true });
  };

  return (
    <LabShell
      id="bias-lab"
      step={step}
      steps={["Meet the screener", "Predict", "Test your prediction", "Get the gap under 5 points", "Explain what worked"]}
      privacy="Every applicant in this lab is synthetic (made up by code). No real person's data is used."
      reflection="Accuracy against the old decisions fell when you fixed the gap. Was that a loss? Who should decide?"
      explain={
        <>
          <p>The screener is <strong>logistic regression</strong> written in about 50 lines of TypeScript. It learned from 600 past decisions, then was tested on 2,000 new synthetic applicants.</p>
          <p>Past decisions favored zip zone A. Most Group 1 applicants live there, so the model learned to favor Group 1 without ever seeing anyone&apos;s group. That&apos;s a <strong>proxy</strong> at work.</p>
          <p><strong>Why more data didn&apos;t help.</strong> Extra Group 2 students came with the same unfair decisions attached. More examples of an unfair rule teach the unfair rule better. More data helps when a group is missing from the data; it doesn&apos;t help when the answers themselves are wrong.</p>
          <p>The unfair model also scores highest on &ldquo;accuracy vs past,&rdquo; because it copies the past, bias included. Choosing which number matters is a human decision.</p>
        </>
      }
    >
      <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-6">
        <p className="text-lg">A made-up scholarship screener approves students using grades, essay scores and zip zone. Group 1 and Group 2 are equally qualified. It approves 63% of Group 1 and 26% of Group 2.</p>
        <fieldset className="mt-5" disabled={guess !== null}>
          <legend className="font-display text-xl font-extrabold">Predict: only 15% of its training data came from Group 2. Will adding more Group 2 students close the gap?</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {PREDICTIONS.map((p, i) => <button key={p} type="button" aria-pressed={guess === i} onClick={() => setGuess(i)} className={cx("btn", guess === i ? "btn-secondary bg-ink text-paper" : "btn-quiet")}>{p}</button>)}
          </div>
        </fieldset>

        {guess !== null && (
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div>
              <h2 className="font-display text-xl font-extrabold">{tested ? "Now find what works" : "Test it: slide to 50%"}</h2>
              <div className="mt-3"><Controls s={s} set={change} full locked={!tested} /></div>
              {!tested && <p className="mt-3 text-sm text-ink-soft">The other two levers unlock after your test.</p>}
              <button type="button" className="btn btn-quiet btn-sm mt-4" onClick={() => set(START)}>Put the levers back</button>
            </div>
            <div aria-live="polite">
              <h2 className="font-display text-xl font-extrabold">Results on 2,000 new applicants</h2>
              <div className="mt-3"><Bars rate1={r.rate1} rate2={r.rate2} /></div>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className={cx("rounded-md p-2", r.gap < 5 ? "bg-green-tint" : "bg-red-tint")}><dt className="text-xs">Approval gap</dt><dd className="font-code text-2xl font-bold">{r.gap}</dd></div>
                <div className="rounded-md bg-paper-2 p-2"><dt className="text-xs">Accuracy vs past</dt><dd className="font-code text-2xl font-bold">{r.accPast}%</dd></div>
                <div className="rounded-md bg-paper-2 p-2"><dt className="text-xs">Accuracy vs review</dt><dd className="font-code text-2xl font-bold">{r.accFair}%</dd></div>
              </dl>
              {tested && !fixed && <p className="mt-3 rounded-md bg-yellow-tint px-3 py-2"><strong>{guess === 2 ? "You called it." : "Not what you predicted."}</strong> Group 2 is now half the data, and the gap is still {runBiasLab({ ...START, shareGroup2: 0.5 }).gap} points.</p>}
            </div>
          </div>
        )}

        {fixed && (
          <fieldset className="animate-rise mt-8 border-t border-rule pt-6">
            <legend className="float-left w-full font-display text-xl font-extrabold">Explain: why didn&apos;t more Group 2 students help?</legend>
            <div className="clear-both grid gap-2 pt-3">
              {REASONS.map((x, i) => <button key={x.text} type="button" disabled={explained} aria-pressed={reason === i} onClick={() => explain(i)} className={cx("btn justify-start text-left", reason === i ? (x.right ? "border-green bg-green-tint" : "border-red bg-red-tint") : "btn-quiet")}>{x.text}</button>)}
            </div>
            <p className="mt-3" aria-live="polite">{reason !== null && (explained ? "Right. Lab complete: you predicted, tested and explained it." : reason === 1 ? "You gave it as many Group 2 students as Group 1, and the gap didn't move. Try another." : "It never sees the group. Zip zone hints at it, though. Try another.")}</p>
          </fieldset>
        )}
      </div>
    </LabShell>
  );
}
