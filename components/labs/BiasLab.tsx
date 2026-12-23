"use client";
// components/labs/BiasLab.tsx: Lab L6 Bias Garage (and its Lesson 3.3 preview). Three levers: rebalance the
// training data, remove the zip-code proxy, use human-reviewed labels. Watch approval rates by group and accuracy.
import { useEffect, useMemo, useState } from "react";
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

function Controls({ s, set, full }: { s: BiasSettings; set: (p: Partial<BiasSettings>) => void; full: boolean }) {
  return (
    <div className="grid gap-4">
      <label className="block">
        <span className="flex justify-between text-sm font-semibold"><span>Training data from Group 2</span><span className="font-code">{Math.round(s.shareGroup2 * 100)}%</span></span>
        <input type="range" min={0.1} max={0.5} step={0.05} value={s.shareGroup2} onChange={(e) => set({ shareGroup2: Number(e.target.value) })} />
      </label>
      <label className="flex items-start gap-3">
        <input type="checkbox" className="mt-1" checked={!s.useZip} onChange={(e) => set({ useZip: !e.target.checked })} />
        <span><span className="block font-semibold">Remove the zip-code feature</span><span className="block text-sm text-ink-soft">Zip zone A is mostly Group 1, so it works as a proxy for group.</span></span>
      </label>
      {full && (
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-1" checked={s.fairLabels} onChange={(e) => set({ fairLabels: e.target.checked })} />
          <span><span className="block font-semibold">Use human-reviewed labels</span><span className="block text-sm text-ink-soft">Replace biased past decisions with a careful review based on grades and essays only.</span></span>
        </label>
      )}
    </div>
  );
}

function useBias(initial: BiasSettings) {
  const [s, setS] = useState(initial);
  const r = useMemo(() => runBiasLab(s), [s]);
  return { s, set: (p: Partial<BiasSettings>) => setS((o) => ({ ...o, ...p })), r, reset: () => setS(initial) };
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
          <p className="mt-1 text-sm text-ink-soft">All applicants are synthetic. The full lab adds a third lever and an accuracy trade-off.</p>
        </div>
      </div>
      <Link href="/test-track/bias-lab/" className="btn btn-quiet btn-sm mt-4">Open the full Bias Garage</Link>
    </div>
  );
}

export function BiasLab() {
  const { s, set, r, reset } = useBias(START);
  const dispatch = useProgress((st) => st.dispatch);
  const changed = JSON.stringify(s) !== JSON.stringify(START);
  const step = !changed ? 1 : r.gap < 5 ? 4 : 2;

  useEffect(() => {
    if (changed) dispatch({ type: "lab", labId: "bias-lab", score: 100 - r.gap, goalReached: r.gap < 5 });
  }, [r.gap, changed, dispatch]);

  return (
    <LabShell
      id="bias-lab"
      step={step}
      steps={["Meet the screener", "Inspect outcomes by group", "Pull a lever and retrain", "Compare fairness and accuracy", "Gap under 5 points"]}
      privacy="Every applicant in this lab is synthetic (made up by the team). No real person's data is used."
      reflection="Removing the zip code lowered accuracy on past decisions. Was that a loss? Who should decide that trade-off?"
      explain={
        <>
          <p>The screener is <strong>logistic regression</strong> written in about 50 lines of TypeScript. It learned from 600 past decisions, then was tested on 2,000 new synthetic applicants.</p>
          <p>Past decisions favored zip zone A. Because most Group 1 applicants live there, the model learned to favor Group 1, even though it never saw anyone&apos;s group. That&apos;s a <strong>proxy</strong> at work.</p>
          <p>Notice the trade-off: the unfair model scores highest on &ldquo;accuracy on past decisions,&rdquo; because it copies the past perfectly, bias included. Fairness measured by group (demographic parity) tells a different story. Choosing which number matters is a human decision.</p>
        </>
      }
    >
      <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-6">
        <p className="text-lg">A made-up scholarship screener decides who gets approved, using grades, essay scores and zip zone. Your job: shrink the approval gap between Group 1 and Group 2 to under 5 points.</p>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="font-display text-xl font-extrabold">Levers</h2>
            <div className="mt-3"><Controls s={s} set={set} full /></div>
            <button type="button" className="btn btn-quiet btn-sm mt-4" onClick={reset}>Reset lab</button>
          </div>
          <div aria-live="polite">
            <h2 className="font-display text-xl font-extrabold">Results on 2,000 new applicants</h2>
            <div className="mt-3"><Bars rate1={r.rate1} rate2={r.rate2} /></div>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className={cx("rounded-md p-2", r.gap < 5 ? "bg-green-tint" : "bg-red-tint")}><dt className="text-xs">Approval gap</dt><dd className="font-code text-2xl font-bold">{r.gap}</dd></div>
              <div className="rounded-md bg-paper-2 p-2"><dt className="text-xs">Accuracy vs past</dt><dd className="font-code text-2xl font-bold">{r.accPast}%</dd></div>
              <div className="rounded-md bg-paper-2 p-2"><dt className="text-xs">Accuracy vs review</dt><dd className="font-code text-2xl font-bold">{r.accFair}%</dd></div>
            </dl>
            {r.gap < 5 && <p className="mt-3 rounded-md bg-green-tint px-3 py-2 font-semibold">Gap under 5 points. Fair Road badge unlocked.</p>}
          </div>
        </div>
      </div>
    </LabShell>
  );
}
