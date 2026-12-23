"use client";
// components/labs/LabShell.tsx: the frame every Test Track lab shares (playbook figure 2):
// intro → setup → experiment → goal reached? → explain → reflect → badge. Shows the steps, goal status,
// a privacy note, the "What just happened?" explainer (closed until the goal is reached) and a reflection box saved on this device.
import { CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { useProgress } from "@/lib/progress/store";
import type { LabId } from "@/lib/progress/model";
import { LABS } from "@/content/catalog";
import { cx } from "@/lib/site";
import { useStored } from "@/lib/useStored";

type Props = {
  id: LabId;
  steps: string[];
  step: number;
  children: React.ReactNode;
  explain: React.ReactNode;
  reflection: string;
  privacy?: string;
};

/** The explanation gives the experiment away, so it stays closed until the goal is reached. */
export function Explain({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <section className="mt-12 rounded-lg bg-asphalt p-6 text-on-dark on-dark" aria-labelledby="what-h">
      <h2 id="what-h" className="text-2xl text-yellow">What just happened?</h2>
      {open ? <div className="prose-road mt-3 text-[1.05rem]">{children}</div> : <p className="mt-3 flex items-center gap-2 text-[1.05rem]"><Lock size={20} className="shrink-0" aria-hidden /> Finish the lab to open this.</p>}
    </section>
  );
}

export function LabShell({ id, steps, step, children, explain, reflection, privacy = "Everything in this lab runs in your browser. Nothing you make here is uploaded." }: Props) {
  const lab = LABS.find((l) => l.id === id)!;
  const state = useProgress((s) => s.progress.labs[id]);
  const hydrated = useProgress((s) => s.hydrated);
  const open = hydrated && !!state?.goalReached;
  const [note, setNote] = useStored(`ltl.reflect.${id}`);

  return (
    <div className="container-road py-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18.75rem]">
        <div className="min-w-0">
          <p className="font-semibold text-blue">Test Track lab {lab.code.slice(1)}</p>
          <h1 className="mt-2 text-[clamp(2.4rem,5.5vw,4rem)] font-black leading-[0.98]">{lab.title}</h1>
          <p className="mt-3 text-xl">Goal: {lab.goal}.</p>
          <p className="mt-4 flex items-start gap-2 rounded-md bg-green-tint px-3 py-2 text-[0.95rem]"><ShieldCheck size={20} className="mt-0.5 shrink-0 text-green" aria-hidden /> {privacy}</p>
          <div className="mt-8">{children}</div>
          <Explain open={open}>{explain}</Explain>
          {/* Some reflection questions mention the result, so they wait too. A saved answer always stays visible. */}
          {(open || note) && <section className="mt-8" aria-labelledby="reflect-h">
            <h2 id="reflect-h" className="text-2xl">Reflect</h2>
            <label className="mt-2 block">
              <span className="block text-lg">{reflection}</span>
              <textarea className="field mt-2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Your answer stays on this device." />
            </label>
          </section>}
        </div>
        <aside className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
          <div className="rounded-lg border-2 border-ink bg-sign-white p-4">
            <h2 className="font-display text-lg font-extrabold">Lab steps</h2>
            <ol className="mt-3 grid gap-2">
              {steps.map((s, i) => (
                <li key={s} className={cx("flex items-start gap-2", i < step ? "text-ink" : i === step ? "font-semibold" : "text-ink-soft")} aria-current={i === step ? "step" : undefined}>
                  <span className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-full font-code text-xs font-bold", i < step ? "bg-green text-sign-white" : i === step ? "bg-yellow text-asphalt" : "bg-paper-3")}>{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <div className="mt-4 border-t border-rule pt-3" aria-live="polite">
              {hydrated && state?.goalReached ? (
                <p className="flex items-center gap-2 font-semibold text-green"><CheckCircle2 size={20} aria-hidden /> Goal reached (+100 mi)</p>
              ) : (
                <p className="text-ink-soft">Goal not reached yet.{state?.best !== undefined ? ` Best so far: ${state.best}.` : ""}</p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
