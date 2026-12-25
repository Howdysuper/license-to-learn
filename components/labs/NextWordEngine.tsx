"use client";
// components/labs/NextWordEngine.tsx: the next-word predictor in Lesson 1.5 and Lab L3. Shows the top five odds as bars, a
// temperature dial, and lets you add words yourself or let the model pick. In Lab L3 the same odds are also a road you can
// drive (components/road/ForkRoad.tsx). On Home they are the overhead signs (components/guide/SignDemo.tsx).
import { RotateCcw } from "lucide-react";
import type { ForkRoad } from "@/components/road/ForkRoad";
import { cx } from "@/lib/site";
import type { TruthCheck } from "./TruthCheck";
import { useNextWord, wordLabel, type Added } from "./useNextWord";

type Props = {
  variant?: "mini" | "full";
  start?: string;
  /** Extra parts for Lab L3, passed in by the lab so that lessons never download them. */
  extras?: { Road: typeof ForkRoad; Truth: typeof TruthCheck };
  onWord?: (info: Added) => void;
};

export function NextWordEngine({ start = "The light turned", extras, onWord }: Props) {
  const { text, setText, temp, setTemp, odds, source, ended, last, move, surest, add, predict, reset } = useNextWord(start, onWord);
  const bars = (
    <ol className="mt-2 grid gap-1.5" aria-label="Top five next words">
      {odds.slice(0, 5).map((p) => (
        <li key={p.word}>
          <button type="button" disabled={ended} onClick={() => add(p.word)} className="group grid w-full grid-cols-[minmax(0,7.5rem)_1fr_3.2rem] items-center gap-3 rounded-md px-2 py-1 text-left hover:bg-paper-2">
            <span className="truncate font-code text-[0.95rem]"><span className="sr-only">Add </span>{wordLabel(p.word)}</span>
            <span className="h-3 overflow-hidden rounded-sm bg-paper-3" aria-hidden>
              <span className="block h-full origin-left bg-yellow transition-transform duration-300" style={{ transform: `scaleX(${p.p})` }} />
            </span>
            <span className="text-right font-code text-sm tabular-nums">{Math.round(p.p * 100)}%</span>
          </button>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <label className="block">
        <span className="text-sm font-semibold">Sentence so far (edit it to start your own)</span>
        <input className="field mt-1 font-code" value={text} onChange={(e) => setText(e.target.value)} maxLength={120} />
      </label>

      <div className={cx("mt-4", ended && !extras && "opacity-50")}>
        <p className="text-sm text-ink-soft">
          {ended ? "Sentence finished. Start over to try again." : `Next-word odds (${source === "trigram" ? "from the last two words" : source === "bigram" ? "from the last word only" : "from overall word counts"})`}
        </p>
        {!ended && odds.length === 1 && <p className="mt-1 text-sm"><strong>Only one word ever came next here,</strong> so temperature cannot change it. Add it and keep going, or start over.</p>}
        {extras ? <extras.Road odds={odds} ended={ended} move={move} onPick={(w) => add(w)} flat={bars} /> : bars}
      </div>

      <div className="mt-4 grid items-end gap-4 sm:grid-cols-[1fr_auto]">
        <label className="block">
          <span className="flex justify-between text-sm font-semibold">
            <span>Temperature</span>
            <span className="font-code tabular-nums">{temp.toFixed(1)} {temp < 0.3 ? "(safe)" : temp > 1.4 ? "(wild)" : ""}</span>
          </span>
          <input type="range" min={0} max={2} step={0.1} value={temp} onChange={(e) => setTemp(Number(e.target.value))} aria-label="Temperature" aria-describedby="temp-note" />
          <span id="temp-note" className="block text-sm text-ink-soft">How much risk it takes. Low sticks to the likeliest word. High gambles on unlikely ones.</span>
        </label>
        <div className="flex gap-2">
          <button type="button" onClick={predict} disabled={ended} className="btn btn-primary">Predict next word</button>
          <button type="button" onClick={reset} className="btn btn-quiet"><RotateCcw size={18} aria-hidden /> Start over</button>
        </div>
      </div>
      {extras && ended && <extras.Truth key={text} surest={surest} />}
      {last && !ended && (
        <p className="mt-3 text-sm text-ink-soft" aria-live="polite">
          Added &ldquo;{wordLabel(last)}&rdquo;. The model never checks whether the sentence is true; it only follows patterns it counted.
        </p>
      )}
    </div>
  );
}
