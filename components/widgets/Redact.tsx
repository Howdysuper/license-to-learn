"use client";
// components/widgets/Redact.tsx: Lesson 3.4 "Redact it". Click every piece of personal data in four prompts
// before "sending". All names, places and numbers are invented for this activity.
import { useState } from "react";
import { useProgress } from "@/lib/progress/store";
import { cx } from "@/lib/site";

// segments: [text, isPersonal]
type Seg = [string, boolean];
const PROMPTS: { title: string; segs: Seg[] }[] = [
  { title: "Essay help", segs: [["Hi, I'm ", false], ["Jordan Ellison", true], [" from ", false], ["4127 Birchwood Lane", true], [". Can you help me make my essay about my ", false], ["grandmother's dementia diagnosis", true], [" sound stronger?", false]] },
  { title: "Group project", segs: [["Make a group chat message for my project partners ", false], ["Priya (555-0148)", true], [" and ", false], ["Marcus (555-0193)", true], [" saying we meet Tuesday in the library.", false]] },
  { title: "Schedule", segs: [["My student ID is ", false], ["20488317", true], [" and my locker combo is ", false], ["14-32-07", true], [". Make me a study schedule for finals week.", false]] },
  { title: "Advice", segs: [["My friend ", false], ["Sam Okafor", true], [" told me privately that ", false], ["they're failing chemistry and their parents don't know", true], [". How can I help them study?", false]] },
];
const TOTAL = PROMPTS.reduce((s, p) => s + p.segs.filter((x) => x[1]).length, 0);

export default function Redact() {
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [sent, setSent] = useState(false);
  const dispatch = useProgress((s) => s.dispatch);
  const found = PROMPTS.reduce((s, p, i) => s + p.segs.filter((x, j) => x[1] && hidden[`${i}-${j}`]).length, 0);
  const falsePos = PROMPTS.reduce((s, p, i) => s + p.segs.filter((x, j) => !x[1] && hidden[`${i}-${j}`]).length, 0);

  const send = () => {
    setSent(true);
    if (found === TOTAL) dispatch({ type: "flag", flag: "redact-all" });
  };

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <p className="text-sm text-ink-soft">Click or tap a phrase to black it out. Click again to undo. Everything here is made up.</p>
      <ol className="mt-4 grid gap-4">
        {PROMPTS.map((p, i) => (
          <li key={p.title} className="rounded-md bg-paper-2 p-4">
            <p className="text-sm font-semibold">{p.title}</p>
            <p className="mt-1 text-lg leading-loose">
              {p.segs.map(([t, personal], j) => {
                const key = `${i}-${j}`;
                const on = !!hidden[key];
                return (
                  <button key={key} type="button" aria-pressed={on} onClick={() => { setHidden((h) => ({ ...h, [key]: !h[key] })); setSent(false); }} className={cx("rounded-sm px-0.5 text-left", on ? "bg-asphalt text-asphalt" : "hover:bg-yellow-tint", sent && personal && !on && "outline outline-2 outline-red")} aria-label={on ? `Redacted: ${t}. Undo` : `Redact: ${t}`}>
                    {t}
                  </button>
                );
              })}
            </p>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap items-center gap-3" aria-live="polite">
        <button type="button" className="btn btn-primary" onClick={send}>Send prompts</button>
        {sent && (
          <p className="font-semibold">
            {found === TOTAL ? `All ${TOTAL} pieces of personal data removed. Safe to send.` : `You caught ${found} of ${TOTAL}. Personal data still showing is outlined in red.`}
            {falsePos > 0 && ` You also blacked out ${falsePos} harmless ${falsePos === 1 ? "phrase" : "phrases"}; that's OK, but the AI may need them to help.`}
          </p>
        )}
      </div>
    </div>
  );
}
