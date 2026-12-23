"use client";
// components/tools/PolicyDecoder.tsx: "Is this AI use allowed in my class?" Teacher policy × task → Go / Ask first / Stop,
// with the reason, a disclosure tip and a ready-to-send message. The whole decision table is shown under "How we decide".
import { useState } from "react";
import { ASK_MESSAGE, POLICIES, TASKS, decide, type PolicyId, type Verdict } from "@/content/policy";
import { useProgress } from "@/lib/progress/store";
import { cx } from "@/lib/site";

const VERDICT: Record<Verdict, { label: string; cls: string; sign: string }> = {
  GO: { label: "Go", cls: "border-green bg-green-tint", sign: "var(--guide-green)" },
  ASK: { label: "Ask first", cls: "border-ink bg-yellow-tint", sign: "var(--bus-yellow)" },
  STOP: { label: "Stop", cls: "border-red bg-red-tint", sign: "var(--stop-red)" },
};

function VerdictSign({ v }: { v: Verdict }) {
  return (
    <svg viewBox="0 0 60 60" width={56} height={56} aria-hidden>
      {v === "STOP" ? (
        <polygon points="18,3 42,3 57,18 57,42 42,57 18,57 3,42 3,18" fill="var(--stop-red)" />
      ) : v === "ASK" ? (
        <rect x="9" y="9" width="42" height="42" rx="4" transform="rotate(45 30 30)" fill="var(--bus-yellow)" stroke="var(--asphalt)" strokeWidth="2" />
      ) : (
        <circle cx="30" cy="30" r="27" fill="var(--guide-green)" />
      )}
      <text x="30" y="31" textAnchor="middle" dominantBaseline="central" fontFamily="var(--font-display)" fontWeight={900} fontSize={v === "ASK" ? 13 : 14} fill={v === "ASK" ? "var(--asphalt)" : "var(--white-sign)"}>{v === "ASK" ? "ASK" : v}</text>
    </svg>
  );
}

export function PolicyDecoder({ onDecide }: { onDecide?: () => void }) {
  const [policy, setPolicy] = useState<PolicyId | null>(null);
  const [task, setTask] = useState<string | null>(null);
  const dispatch = useProgress((s) => s.dispatch);
  const cell = policy && task ? decide(policy, task) : null;
  const taskLabel = TASKS.find((t) => t.id === task)?.label ?? "";

  const choose = (p: PolicyId | null, t: string | null) => {
    if (p && t) {
      dispatch({ type: "tool", tool: "policy" });
      onDecide?.();
    }
  };

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <fieldset>
        <legend className="font-display text-lg font-extrabold">Step 1: What does your teacher&apos;s policy say?</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {POLICIES.map((p) => (
            <label key={p.id} className="flex cursor-pointer flex-col rounded-md border-2 border-rule-strong p-3 has-[:checked]:border-ink has-[:checked]:bg-paper-2">
              <span className="flex items-center gap-2 font-semibold"><input type="radio" name="policy" checked={policy === p.id} onChange={() => { setPolicy(p.id); choose(p.id, task); }} />{p.label}</span>
              <span className="mt-1 text-sm text-ink-soft">{p.plain}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-5 block">
        <span className="font-display text-lg font-extrabold">Step 2: What do you want AI to do?</span>
        <select className="field mt-2" value={task ?? ""} onChange={(e) => { setTask(e.target.value || null); choose(policy, e.target.value || null); }}>
          <option value="">Choose a task</option>
          {TASKS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      </label>
      <div aria-live="polite">
        {cell && policy && (
          <div className={cx("animate-rise mt-5 flex gap-4 rounded-md border-2 p-4", VERDICT[cell.verdict].cls)}>
            <VerdictSign v={cell.verdict} />
            <div>
              <p className="font-display text-2xl font-black">{VERDICT[cell.verdict].label}</p>
              <p className="mt-1">{cell.note}</p>
              {cell.verdict !== "STOP" && policy !== "no-ai" && <p className="mt-2 text-sm">Disclosure tip: say which tool you used, when, and for what. <a href="/toolkit/citation-builder/">Build a disclosure statement</a>.</p>}
              {cell.verdict === "ASK" && (
                <div className="mt-3">
                  <p className="text-sm font-semibold">Ready-to-send message</p>
                  <p className="mt-1 rounded-md bg-sign-white px-3 py-2 text-[0.95rem]">{ASK_MESSAGE(taskLabel)}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function DecisionTable() {
  return (
    <div className="overflow-x-auto rounded-lg border-2 border-ink" role="region" tabIndex={0} aria-label="Policy decision table">
      <table className="w-full min-w-[45rem] border-collapse text-left text-[0.95rem]">
        <caption className="sr-only">Policy Decoder decision table: tasks against teacher policies</caption>
        <thead className="bg-asphalt text-on-dark">
          <tr>
            <th scope="col" className="p-3">Task</th>
            {POLICIES.map((p) => <th key={p.id} scope="col" className="p-3">{p.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {TASKS.map((t) => (
            <tr key={t.id} className="border-t border-rule">
              <th scope="row" className="bg-sign-white p-3 font-semibold">{t.label}</th>
              {POLICIES.map((p) => {
                const c = t.cells[p.id];
                return (
                  <td key={p.id} className={cx("p-3 align-top", c.verdict === "GO" ? "bg-green-tint" : c.verdict === "ASK" ? "bg-yellow-tint" : "bg-red-tint")}>
                    <span className="font-bold">{VERDICT[c.verdict].label}</span>
                    <span className="block text-sm">{c.note}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SCENARIOS: { story: string; policy: PolicyId; task: string }[] = [
  { story: "Biology: \"No AI on this lab report.\" You want AI to check your grammar.", policy: "no-ai", task: "grammar" },
  { story: "History: \"AI for brainstorming only.\" You want 10 possible essay topics.", policy: "ideas", task: "brainstorm" },
  { story: "English: \"AI allowed with disclosure.\" You want feedback on your draft.", policy: "disclose", task: "feedback" },
  { story: "Math: \"AI allowed with disclosure.\" You want AI to solve tonight's problems.", policy: "disclose", task: "math" },
  { story: "Art: \"AI for ideas only.\" You want AI to make an image for your final piece.", policy: "ideas", task: "image" },
  { story: "Physics: \"AI allowed.\" You want a summary of the chapter you haven't read.", policy: "allowed", task: "summarize" },
];

export function PolicyScenarios() {
  const [picks, setPicks] = useState<(Verdict | null)[]>(SCENARIOS.map(() => null));
  const dispatch = useProgress((s) => s.dispatch);
  const pick = (i: number, v: Verdict) => {
    const next = picks.map((p, k) => (k === i ? v : p));
    setPicks(next);
    if (next.every(Boolean)) dispatch({ type: "flag", flag: "policy-scenarios" });
  };
  return (
    <div className="grid gap-4">
      <ol className="grid gap-3">
        {SCENARIOS.map((s, i) => {
          const right = decide(s.policy, s.task)!;
          const p = picks[i];
          return (
            <li key={i} className="rounded-lg border-2 border-ink bg-sign-white p-4">
              <p className="font-semibold">{i + 1}. {s.story}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(["GO", "ASK", "STOP"] as Verdict[]).map((v) => (
                  <button key={v} type="button" disabled={!!p} aria-pressed={p === v} onClick={() => pick(i, v)} className={cx("btn btn-sm", !p ? "btn-quiet" : v === right.verdict ? "border-green bg-green-tint" : p === v ? "border-red bg-red-tint" : "btn-quiet opacity-60")}>
                    {VERDICT[v].label}
                  </button>
                ))}
              </div>
              {p && <p className="mt-2 text-[0.95rem]" aria-live="polite"><strong>{p === right.verdict ? "Right: " : `The decoder says ${VERDICT[right.verdict].label}: `}</strong>{right.note}</p>}
            </li>
          );
        })}
      </ol>
      <details className="rounded-lg border-2 border-rule-strong p-4">
        <summary className="cursor-pointer font-semibold">Try the full Policy Decoder</summary>
        <div className="mt-4"><PolicyDecoder /></div>
      </details>
    </div>
  );
}
