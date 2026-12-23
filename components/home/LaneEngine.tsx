"use client";
// components/home/LaneEngine.tsx: the small panel in the hero. A real (tiny) language model guesses the next word, and the
// overhead signs in the 3D road show its odds. Each button is a lane: press one and the car moves into it.
import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { useNextWord, wordLabel } from "@/components/labs/useNextWord";
import { cx } from "@/lib/site";
import { useLanes } from "./lanes";

export function LaneEngine() {
  const { text, temp, setTemp, odds, ended, move, add, predict, reset } = useNextWord("The light turned");
  const show = useLanes((s) => s.show);
  const top = odds.slice(0, 3), left = odds.length - top.length;
  // The likeliest word hangs over the middle lane, so the buttons follow the same order as the signs.
  const lanes = [top[1], top[0], top[2]];
  useEffect(() => {
    const first = odds.slice(0, 3);
    show({ text, ended, lanes: ended ? [] : first, others: ended ? 0 : odds.length - first.length }, move);
  }, [text, ended, odds, move, show]);

  return (
    <div className="rounded-lg border border-rule-dark bg-asphalt/90 p-4 text-on-dark backdrop-blur-sm">
      <p className="text-sm text-on-dark-soft">Those signs are a real, tiny language model guessing the next word. Pick a lane.</p>
      <p className="mt-2 font-code text-lg font-bold leading-snug" aria-live="polite">
        {text}{!ended && <span className="ml-1 inline-block w-[0.6ch] animate-[caret_1s_steps(1)_infinite] bg-yellow" aria-hidden>&nbsp;</span>}
      </p>
      {ended ? (
        <p className="mt-3 text-on-dark-soft">Sentence finished. It sounds fine, and the model never checked whether it was true.</p>
      ) : (
        <ul className="mt-3 grid grid-cols-3 gap-2" aria-label="Next words to pick from">
          {lanes.map((p, i) => p ? (
            <li key={i}>
              <button type="button" onClick={() => add(p.word)} className="group grid min-h-14 w-full place-items-center rounded-md border-2 border-sign-white bg-green px-1 py-1.5 text-center text-sign-white transition-transform hover:-translate-y-0.5 hover:bg-green-dark">
                <span className="max-w-full truncate font-display text-base font-extrabold leading-tight"><span className="sr-only">Take the lane to </span>{p.word === "." ? "stop here" : wordLabel(p.word)}</span>
                <span className="font-code text-sm font-bold tabular-nums text-yellow">{p.p < 0.005 ? "<1" : Math.round(p.p * 100)}%</span>
              </button>
            </li>
          ) : <li key={i} aria-hidden className="min-h-14 rounded-md border-2 border-dashed border-asphalt-3" />)}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={predict} disabled={ended} className="btn btn-yellow btn-sm min-h-11">Let the model drive</button>
        <button type="button" onClick={reset} className={cx("btn btn-ghost-dark btn-sm min-h-11 min-w-11", move.id === 0 && "opacity-60")} aria-label="Start the sentence over"><RotateCcw size={17} aria-hidden /></button>
        <label className="flex min-w-40 flex-1 items-center gap-3 text-sm">
          <span className="shrink-0">Temperature <span className="font-code font-bold tabular-nums">{temp.toFixed(1)}</span></span>
          <input type="range" min={0} max={2} step={0.1} value={temp} onChange={(e) => setTemp(Number(e.target.value))} aria-label="Temperature: low plays it safe, high takes risks" className="accent-[var(--bus-yellow)]" />
        </label>
      </div>
      {left > 0 && !ended && <p className="mt-2 text-sm text-on-dark-soft">{left} more {left === 1 ? "word is" : "words are"} possible but less likely.</p>}
    </div>
  );
}
