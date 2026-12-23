"use client";
// components/widgets/ValuesSliders.tsx: Lesson 3.6. Set priorities for a school AI policy; the site drafts a
// one-paragraph position from simple templates, which the student must edit into their own words.
import { useMemo, useState } from "react";

const VALUES = [
  { id: "learning", label: "Protect real learning", low: "Speed matters more", high: "Learning comes first" },
  { id: "access", label: "Help students who need support", low: "Not a priority", high: "Top priority" },
  { id: "privacy", label: "Protect student privacy", low: "Some risk is fine", high: "Strict limits" },
  { id: "fairness", label: "Check tools for bias", low: "Trust the vendor", high: "Test every year" },
  { id: "planet", label: "Limit energy use", low: "Not a concern", high: "Use AI sparingly" },
] as const;
type V = Record<(typeof VALUES)[number]["id"], number>;

function draft(v: V): string {
  const s: string[] = [];
  s.push(v.learning >= 3 ? "Our school should allow AI when it helps students learn, not when it replaces their thinking." : "Our school should let students use AI freely to work faster, as long as they're honest about it.");
  if (v.access >= 4) s.push("AI tools like read-aloud, captions and translation should be available to every student who needs them.");
  if (v.privacy >= 4) s.push("Students should never have to enter personal information into AI tools, and the school should only approve tools that don't train on student data.");
  else if (v.privacy >= 2) s.push("The school should review the privacy settings of any AI tool it recommends.");
  if (v.fairness >= 4) s.push("Any AI used to grade or make decisions about students should be tested for bias every year, and a teacher must make the final call.");
  if (v.planet >= 4) s.push("Because data centers use real energy and water, we should use AI when it adds value, not by default.");
  s.push("Teachers should state their AI rules for each assignment, and students should disclose how they used AI.");
  return s.join(" ");
}

export default function ValuesSliders() {
  const [v, setV] = useState<V>({ learning: 4, access: 3, privacy: 4, fairness: 3, planet: 2 });
  const generated = useMemo(() => draft(v), [v]);
  const [text, setText] = useState<string | null>(null);
  const edited = text !== null && text.trim() !== generated.trim();

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="grid gap-4">
          {VALUES.map((x) => (
            <label key={x.id} className="block">
              <span className="flex justify-between text-sm font-semibold"><span>{x.label}</span><span className="font-code">{v[x.id]}/5</span></span>
              <input type="range" min={1} max={5} value={v[x.id]} onChange={(e) => { setV((o) => ({ ...o, [x.id]: Number(e.target.value) })); setText(null); }} />
              <span className="flex justify-between text-xs text-ink-soft"><span>{x.low}</span><span>{x.high}</span></span>
            </label>
          ))}
        </div>
        <div>
          <label className="block">
            <span className="text-sm font-semibold">Draft position (now make it yours: edit at least one sentence)</span>
            <textarea className="field mt-1 min-h-56" value={text ?? generated} onChange={(e) => setText(e.target.value)} />
          </label>
          <p className="mt-2 text-sm" aria-live="polite">
            {edited ? "Edited: this is now your position. Could you defend it to your principal?" : "This draft came from templates, not from you. Change it until you'd sign it."}
          </p>
        </div>
      </div>
    </div>
  );
}
