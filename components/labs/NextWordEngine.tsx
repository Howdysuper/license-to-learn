"use client";
// components/labs/NextWordEngine.tsx: the live next-word predictor (home hero, Lesson 1.5 and Lab L3).
// Shows the top-5 next-word odds as bars, a temperature dial, and lets you add words yourself or let the model pick.
// In Lab L3 the same odds are also a road you can drive (components/road/ForkRoad.tsx).
import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { CORPUS } from "@/content/corpus";
import { applyTemperature, buildModel, nextProbs, sample, seeded, type Prob } from "@/lib/labs/ngram";
import type { ForkRoad } from "@/components/road/ForkRoad";
import { cx } from "@/lib/site";
import type { TruthCheck } from "./TruthCheck";

let cached: ReturnType<typeof buildModel> | null = null;
const getModel = () => (cached ??= buildModel(CORPUS));

type Props = {
  variant?: "hero" | "mini" | "full";
  start?: string;
  /** Extra parts for Lab L3, passed in by the lab so that Home never downloads them. */
  extras?: { Road: typeof ForkRoad; Truth: typeof TruthCheck };
  onWord?: (info: { word: string; rank: number; temperature: number; text: string; picked: boolean }) => void;
};

export function NextWordEngine({ variant = "mini", start = "The light turned", extras, onWord }: Props) {
  const model = useMemo(() => getModel(), []);
  const [text, setText] = useState(start);
  const [temp, setTemp] = useState(1);
  const [rand] = useState(() => seeded(Date.now() % 100000));
  const [last, setLast] = useState<string | null>(null);
  const [move, setMove] = useState({ id: 0, word: "" });
  const [surest, setSurest] = useState<Prob | null>(null); // the word the model was most confident about

  const { probs, source } = useMemo(() => nextProbs(model, text), [model, text]);
  const shaped = useMemo(() => applyTemperature(probs, temp), [probs, temp]);
  const top = shaped.slice(0, 5);
  const ended = /\.\s*$/.test(text);

  const add = (word: string, picked = true) => {
    const rank = probs.findIndex((p) => p.word === word);
    const next = word === "." ? text.trimEnd() + "." : `${text.trimEnd()} ${word}`;
    setText(next);
    setLast(word);
    setMove({ id: move.id + 1, word });
    const odds = shaped.find((x) => x.word === word)?.p ?? 0;
    if (word !== "." && odds > (surest?.p ?? 0)) setSurest({ word, p: odds });
    onWord?.({ word, rank, temperature: temp, text: next, picked });
  };
  const predict = () => add(sample(shaped, rand), false);
  const reset = () => {
    setText(start);
    setLast(null);
    setSurest(null);
  };

  const dark = variant === "hero";
  const label = (w: string) => (w === "." ? "(end of sentence)" : w);
  const bars = (
    <ol className="mt-2 grid gap-1.5" aria-label="Top five next words">
      {top.map((p) => (
        <li key={p.word}>
          <button type="button" disabled={ended} onClick={() => add(p.word)} className={cx("group grid w-full grid-cols-[minmax(0,7.5rem)_1fr_3.2rem] items-center gap-3 rounded-md px-2 py-1 text-left", dark ? "hover:bg-asphalt-3" : "hover:bg-paper-2")}>
            <span className="truncate font-code text-[0.95rem]"><span className="sr-only">Add </span>{label(p.word)}</span>
            <span className={cx("h-3 overflow-hidden rounded-sm", dark ? "bg-asphalt-3" : "bg-paper-3")} aria-hidden>
              <span className="block h-full origin-left bg-yellow transition-transform duration-300" style={{ transform: `scaleX(${p.p})` }} />
            </span>
            <span className="text-right font-code text-sm tabular-nums">{Math.round(p.p * 100)}%</span>
          </button>
        </li>
      ))}
    </ol>
  );

  return (
    <div className={cx("rounded-lg border-2 p-4 sm:p-5", dark ? "border-rule-dark bg-asphalt-2 text-on-dark" : "border-ink bg-sign-white")}>
      {variant !== "hero" && (
        <label className="block">
          <span className="text-sm font-semibold">Sentence so far (edit it to start your own)</span>
          <input className="field mt-1 font-code" value={text} onChange={(e) => setText(e.target.value)} maxLength={120} />
        </label>
      )}
      {variant === "hero" && (
        <p className="font-code text-lg leading-snug sm:text-xl" aria-live="polite">
          {text}
          <span className="ml-1 inline-block w-[0.6ch] animate-[caret_1s_steps(1)_infinite] bg-yellow" aria-hidden>&nbsp;</span>
        </p>
      )}

      <div className={cx("mt-4", ended && !extras && "opacity-50")}>
        <p className={cx("text-sm", dark ? "text-on-dark-soft" : "text-ink-soft")}>
          {ended ? "Sentence finished. Start over to try again." : `Next-word odds (${source === "trigram" ? "from the last two words" : source === "bigram" ? "from the last word only" : "from overall word counts"})`}
        </p>
        {extras ? <extras.Road odds={shaped} ended={ended} move={move} onPick={(w) => add(w)} flat={bars} /> : bars}
      </div>

      <div className="mt-4 grid items-end gap-4 sm:grid-cols-[1fr_auto]">
        <label className="block">
          <span className={cx("flex justify-between text-sm font-semibold", dark && "text-on-dark")}>
            <span>Temperature</span>
            <span className="font-code tabular-nums">{temp.toFixed(1)} {temp < 0.3 ? "(safe)" : temp > 1.4 ? "(wild)" : ""}</span>
          </span>
          <input type="range" min={0} max={2} step={0.1} value={temp} onChange={(e) => setTemp(Number(e.target.value))} aria-label="Temperature" className={dark ? "accent-[var(--bus-yellow)]" : ""} />
        </label>
        <div className="flex gap-2">
          <button type="button" onClick={predict} disabled={ended} className={cx("btn", dark ? "btn-yellow" : "btn-primary")}>
            Predict next word
          </button>
          <button type="button" onClick={reset} className={cx("btn", dark ? "btn-ghost-dark" : "btn-quiet")} aria-label="Reset sentence">
            <RotateCcw size={18} aria-hidden />
          </button>
        </div>
      </div>
      {extras && ended && <extras.Truth key={text} surest={surest} />}
      {last && !ended && variant !== "hero" && (
        <p className="mt-3 text-sm text-ink-soft" aria-live="polite">
          Added &ldquo;{label(last)}&rdquo;. The model never checks whether the sentence is true; it only follows patterns it counted.
        </p>
      )}
    </div>
  );
}
