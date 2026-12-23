"use client";
// components/widgets/FeedbackCompare.tsx: Lesson 2.4. Paste your own paragraph (stays on the device) or use the sample,
// choose a feedback-only template, then compare what a "rewrite" and a "critique" response look like.
import { useState } from "react";

const SAMPLE = "Social media is bad for teenagers. Many teens use it every day. It makes people feel bad about themselves because they compare their lives to others. Social media is bad for teenagers and they should use it less.";

const TEMPLATES = [
  "List the 3 weakest points in my argument. Do not rewrite my text.",
  "Which sentence is hardest to follow? Explain why, but don't fix it.",
  "Does my conclusion match my first sentence? Answer yes or no and point to the words.",
];

export default function FeedbackCompare() {
  const [text, setText] = useState(SAMPLE);
  const [tpl, setTpl] = useState(0);
  const [view, setView] = useState<"rewrite" | "critique">("critique");
  const isSample = text.trim() === SAMPLE;

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <label className="block">
        <span className="text-sm font-semibold">Your paragraph (never leaves this device)</span>
        <textarea className="field mt-1" value={text} onChange={(e) => setText(e.target.value)} maxLength={1200} />
      </label>
      <fieldset className="mt-4">
        <legend className="text-sm font-semibold">Pick a feedback-only prompt</legend>
        <div className="mt-2 grid gap-2">
          {TEMPLATES.map((t, i) => (
            <label key={t} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border-2 border-rule-strong px-3 py-2 has-[:checked]:border-green has-[:checked]:bg-green-tint">
              <input type="radio" name="fb-tpl" checked={tpl === i} onChange={() => setTpl(i)} />
              <span className="font-code text-[0.9rem]">{t}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 flex gap-2" role="tablist" aria-label="Compare responses">
        {(["rewrite", "critique"] as const).map((v) => (
          <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`btn btn-sm ${view === v ? "btn-secondary bg-ink text-paper" : "btn-quiet"}`}>
            {v === "rewrite" ? "If you ask: \"Rewrite it better\"" : "If you ask for critique only"}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="mt-3 rounded-md border-2 border-dashed border-rule-strong p-4">
        {view === "rewrite" ? (
          <>
            <p className="text-sm font-semibold text-red">Sample AI rewrite (the AI becomes the author)</p>
            <p className="mt-2">While social media offers connection, a growing body of evidence suggests that constant comparison with curated online lives can erode adolescents&apos; self-esteem. Moderating daily use may therefore be a prudent step toward healthier digital habits.</p>
            <p className="mt-3 text-sm text-ink-soft">Polished, but none of these words or choices are yours, and your teacher can&apos;t see what you can do.</p>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold text-green">Sample AI critique (you stay the author)</p>
            {tpl === 0 && (
              <ol className="mt-2 list-decimal pl-5">
                <li>&ldquo;Bad&rdquo; is vague: bad in what way, and for whom?</li>
                <li>You give one reason but no evidence for it (a study, a statistic, an example).</li>
                <li>Your last sentence repeats your first instead of adding a new point.</li>
              </ol>
            )}
            {tpl === 1 && <p className="mt-2">The third sentence is the hardest: &ldquo;it&rdquo; could mean social media or using it every day, and &ldquo;others&rdquo; is unclear. Decide what you mean and say it directly.</p>}
            {tpl === 2 && <p className="mt-2">Yes, but only because it repeats it: &ldquo;Social media is bad for teenagers&rdquo; appears in both. A conclusion should show what your evidence adds up to.</p>}
            <p className="mt-3 text-sm text-ink-soft">Now you decide what to fix, in your own words.</p>
          </>
        )}
        {!isSample && <p className="mt-3 text-sm text-ink-soft">These sample responses are written for the sample paragraph, to show the difference. Copy the prompt and use it with a tool your teacher allows to get feedback on yours.</p>}
      </div>
      <button type="button" className="btn btn-quiet btn-sm mt-4" onClick={() => navigator.clipboard?.writeText(`${TEMPLATES[tpl]}\n\n${text}`)}>Copy prompt with my paragraph</button>
    </div>
  );
}
