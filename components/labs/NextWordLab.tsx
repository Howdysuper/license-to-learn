"use client";
// components/labs/NextWordLab.tsx: Lab L3, the Next-Word Engine. Build sentences word by word, compare temperatures,
// and complete three experiments. Honesty note: this is a trigram model, a toy version of a real LLM.
import { useEffect, useState } from "react";
import { ForkRoad } from "@/components/road/ForkRoad";
import { NextWordEngine } from "./NextWordEngine";
import { TruthCheck } from "./TruthCheck";
import { LabShell } from "./LabShell";
import { SENTENCE_COUNT } from "@/content/corpus";
import { useProgress } from "@/lib/progress/store";

const EXPERIMENTS = [
  { id: "low", text: "Generate a word at temperature 0.3 or lower (safe mode)." },
  { id: "high", text: "Generate a word at temperature 1.5 or higher (wild mode)." },
  { id: "pick", text: "Pick a word yourself that was NOT the model's top choice." },
];

const EXTRAS = { Road: ForkRoad, Truth: TruthCheck };

export function NextWordLab() {
  const [done, setDone] = useState<string[]>([]);
  const dispatch = useProgress((s) => s.dispatch);
  useEffect(() => {
    if (done.length > 0) dispatch({ type: "lab", labId: "next-word", score: done.length, goalReached: done.length === EXPERIMENTS.length });
  }, [done, dispatch]);
  const mark = (id: string) => setDone((d) => (d.includes(id) ? d : [...d, id]));

  return (
    <LabShell
      id="next-word"
      step={done.length === 0 ? 1 : done.length < 3 ? 2 : 4}
      steps={["Type a sentence start", "Watch the odds", "Run the three experiments", "Explain what you saw"]}
      reflection="Did the engine ever say something fluent that was false? Why couldn't it notice?"
      explain={
        <>
          <p>This is a <strong>trigram model</strong>. It read {SENTENCE_COUNT} sentences written for this site, about school and driving, and counted which word followed each pair of words. To predict, it looks up the last two words and turns those counts into odds. If it has never seen that pair, it backs off to just the last word.</p>
          <p>Real chatbots use the same core move, predicting the next token, but with a transformer neural network and billions of parameters trained on far more text. That scale makes them fluent. It doesn&apos;t make them truthful: neither this engine nor a real LLM checks facts while it writes.</p>
          <p><strong>Temperature</strong> reshapes the odds. Low values sharpen them so the top word almost always wins. High values flatten them so unlikely words get a real chance: more creative, and more nonsense.</p>
        </>
      }
    >
      <NextWordEngine
        variant="full"
        extras={EXTRAS}
        onWord={({ rank, temperature, picked }) => {
          if (!picked && temperature <= 0.3) mark("low");
          if (!picked && temperature >= 1.5) mark("high");
          if (picked && rank > 0) mark("pick");
        }}
      />
      <section className="mt-6 rounded-lg border-2 border-ink bg-sign-white p-5" aria-labelledby="exp-h">
        <h2 id="exp-h" className="font-display text-xl font-extrabold">Experiments</h2>
        <ul className="mt-3 grid gap-2">
          {EXPERIMENTS.map((e) => (
            <li key={e.id} className="flex items-start gap-2">
              <span className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-sm border-2 ${done.includes(e.id) ? "border-green bg-green text-sign-white" : "border-rule-strong"}`} aria-hidden>{done.includes(e.id) ? "✓" : ""}</span>
              <span>{e.text}<span className="sr-only">{done.includes(e.id) ? " Done." : " Not done yet."}</span></span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-ink-soft">Tip: &ldquo;Predict next word&rdquo; samples at the current temperature. To pick a word yourself, press its button. A wider road means better odds.</p>
      </section>
    </LabShell>
  );
}
